import { createProductService } from '@/app/lib/storefront/createProductService'
import { bazarcitoStoreConfig } from '../storeConfig'

export const BAZARCITO_NEGOCIO_ID = Number(bazarcitoStoreConfig.negocioId)

const service = createProductService(BAZARCITO_NEGOCIO_ID)

export const getBazarcitoProducts = service.getProducts
export const getBazarcitoProductById = service.getProductById
