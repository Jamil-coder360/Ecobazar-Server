export interface SaveSaleProductsPayload {
  productIds: string[];
}

export interface UpdateSaleProductPayload {
  index?: number;
  status?: boolean;
}