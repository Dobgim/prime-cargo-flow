import { MapPinOff, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { geocode, loadGoogleMaps, PACKAGE_ICON_SVG } from '../lib/googleMaps';
import { buildCurve, haversineKm, modeSpeedKmh, STATUS_PCT } from '../lib/status';
import type { Shipment } from '../lib/types';

const isMoving = (s: string) => !['PENDING', 'ON HOLD', 'DELIVERED'].includes(s);

/**
 * Live route map. The package marker travels along the route at a real-world
 * speed for the transport mode, and remembers its progress between visits.
 */
export function ShipmentMap({ shipment, liveStatus }: { shipment: Shipment; liveStatus: string }) {
  const el = useRef<HTMLDivElement>(null);
  const statusRef = useRef(liveStatus);
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    statusRef.current = liveStatus;
  }, [liveStatus]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;
    const { id, origin, destination, service, shipDate } = shipment;

    (async () => {
      try {
        const maps = await loadGoogleMaps();
        const [a, b] = await Promise.all([geocode(origin), geocode(destination)]);
        if (cancelled) return;
        if (!a || !b || !el.current) {
          setState('unavailable');
          return;
        }
        setState('ready');

        const map = new maps.Map(el.current, {
          zoom: 4,
          center: { lat: (a[0] + b[0]) / 2, lng: (a[1] + b[1]) / 2 },
          scrollwheel: false,
          streetViewControl: false,
          fullscreenControl: false,
          mapTypeControl: false,
          styles: [
            { featureType: 'poi', stylers: [{ visibility: 'off' }] },
            { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9dbe8' }] },
          ],
        });
        const bounds = new maps.LatLngBounds();
        bounds.extend({ lat: a[0], lng: a[1] });
        bounds.extend({ lat: b[0], lng: b[1] });
        map.fitBounds(bounds, 60);

        const dot = (pos: [number, number], color: string, title: string, label: string) => {
          const m = new maps.Marker({
            position: { lat: pos[0], lng: pos[1] },
            map,
            title,
            zIndex: 10,
            icon: { path: maps.SymbolPath.CIRCLE, scale: 9, fillColor: color, fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 },
          });
          m.addListener('click', () =>
            new maps.InfoWindow({ content: `<div style="font-weight:700;font-size:13px">${label}</div><div style="font-size:12px;color:#555">${title}</div>` }).open(map, m),
          );
        };
        dot(a, '#16a34a', origin, 'Origin');
        dot(b, '#dc2626', destination, 'Destination');

        const curve = buildCurve(a, b);
        const path = curve.map(([lat, lng]) => ({ lat, lng }));
        new maps.Polyline({
          path,
          map,
          strokeOpacity: 0,
          icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.55, strokeColor: '#45536f', scale: 2 }, offset: '0', repeat: '12px' }],
        });
        const pct = STATUS_PCT[liveStatus] ?? 0;
        const doneIdx = Math.floor((pct / 100) * (curve.length - 1));
        if (doneIdx > 0) {
          new maps.Polyline({ path: path.slice(0, doneIdx + 1), map, strokeColor: '#ff6a13', strokeOpacity: 0.9, strokeWeight: 4 });
        }

        // ---- Resume position: status milestone or remembered distance, plus time away ----
        const speed = modeSpeedKmh(service);
        const routeKm = Math.max(haversineKm(a, b) * 1.05, 1);
        const savedFrac = parseFloat(localStorage.getItem(`pkgFrac_${id}`) ?? '');
        const startFrac = Math.max(pct / 100, Number.isNaN(savedFrac) ? 0 : savedFrac);
        let sinceMs = 0;
        if (isMoving(liveStatus)) {
          const lastTs = parseFloat(localStorage.getItem(`pkgTs_${id}`) ?? '');
          if (!Number.isNaN(lastTs)) sinceMs = Date.now() - lastTs;
          else if (shipDate) {
            const sd = new Date(shipDate).getTime();
            if (!Number.isNaN(sd)) sinceMs = Date.now() - sd;
          }
        }
        let traveled = Math.min(startFrac * routeKm + (Math.max(0, sinceMs) / 3_600_000) * speed, routeKm);

        const posAt = (km: number) => {
          const f = (km / routeKm) * (curve.length - 1);
          const i = Math.floor(f);
          const j = Math.min(i + 1, curve.length - 1);
          const t = f - i;
          return { lat: curve[i][0] + (curve[j][0] - curve[i][0]) * t, lng: curve[i][1] + (curve[j][1] - curve[i][1]) * t };
        };

        const pkg = new maps.Marker({
          position: posAt(traveled),
          map,
          title: 'Your package',
          zIndex: 1000,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(PACKAGE_ICON_SVG),
            scaledSize: new maps.Size(46, 46),
            anchor: new maps.Point(23, 23),
          },
        });
        pkg.addListener('click', () =>
          new maps.InfoWindow({
            content: `<div style="font-weight:700;font-size:13px">Your package</div><div style="font-size:12px;color:#555">Status: ${statusRef.current}</div>`,
          }).open(map, pkg),
        );

        let last = Date.now();
        timer = setInterval(() => {
          const now = Date.now();
          const hours = (now - last) / 3_600_000;
          last = now;
          const st = statusRef.current;
          if (st === 'DELIVERED') traveled += speed * hours * 500;
          else if (isMoving(st)) traveled += speed * hours;
          traveled = Math.min(Math.max(traveled, 0), routeKm);
          localStorage.setItem(`pkgFrac_${id}`, String(traveled / routeKm));
          localStorage.setItem(`pkgTs_${id}`, String(now));
          pkg.setPosition(posAt(traveled));
          if (traveled >= routeKm && st === 'DELIVERED') clearInterval(timer);
        }, 250);
      } catch (err) {
        console.warn('Shipment map unavailable:', err);
        if (!cancelled) setState('unavailable');
      }
    })();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
    // The map is built once per shipment; live status changes flow in through statusRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shipment.id, shipment.origin, shipment.destination]);

  return (
    <div className="relative h-[380px] overflow-hidden rounded-2xl bg-ink-50 ring-1 ring-ink-100 sm:h-[440px]">
      <div ref={el} className="h-full w-full" />
      {state !== 'ready' && (
        <div className="absolute inset-0 grid place-items-center">
          <img src="/images/world-map.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="relative flex flex-col items-center gap-2 rounded-2xl bg-white/90 px-6 py-4 text-sm text-ink-500 shadow">
            {state === 'loading' ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-signal-500" /> Plotting route...
              </>
            ) : (
              <>
                <MapPinOff className="h-6 w-6 text-ink-400" /> Map unavailable for these locations
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
