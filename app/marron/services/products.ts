import { createProductService } from '@/app/lib/storefront/createProductService'
import { marronStoreConfig } from '../storeConfig'

export const MARRON_NEGOCIO_ID = Number(marronStoreConfig.negocioId)

const service = createProductService(MARRON_NEGOCIO_ID)

export const getMarronProducts = service.getProducts
export const getMarronProductById = service.getProductById
