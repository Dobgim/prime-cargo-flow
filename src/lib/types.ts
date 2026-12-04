export const STATUSES = [
  'PENDING',
  'PICKED UP',
  'IN TRANSIT',
  'OUT FOR DELIVERY',
  'DELIVERED',
  'ON HOLD',
] as const;

export type ShipmentStatus = (typeof STATUSES)[number];

export interface TrackingEvent {
  time: string;
  title: string;
  loc: string;
}

export interface Shipment {
  id: string;
  service: string;
  origin: string;
  destination: string;
  eta: string;
  weight: string;
  status: ShipmentStatus | string;
  shipperName: string;
  shipperPhone: string;
  shipperEmail: string;
  shipperAddress: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail: string;
  receiverAddress: string;
  shipDate: string;
  deliveryTime: string;
  pieceType: string;
  description: string;
  events: TrackingEvent[];
}

export const emptyShipment = (): Shipment => ({
  id: '',
  service: '',
  origin: '',
  destination: '',
  eta: '',
  weight: '',
  status: 'PENDING',
  shipperName: '',
  shipperPhone: '',
  shipperEmail: '',
  shipperAddress: '',
  receiverName: '',
  receiverPhone: '',
  receiverEmail: '',
  receiverAddress: '',
  shipDate: '',
  deliveryTime: '',
  pieceType: '',
  description: '',
  events: [],
});
