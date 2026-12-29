/** Filled in by the owner under Admin → Store details. */
export interface StoreSettings {
  businessName: string;
  address: string;
  phone: string;
  email: string;
  supportHours: string | null;
  grievanceOfficer: string | null;
  /** In words, such as "5 to 8 days". */
  deliveryTime: string | null;
  returnDays: number;
  refundDays: number;
}

export interface PublicStore extends StoreSettings {
  shippingFee: number;
  freeShippingMin: number;
}
