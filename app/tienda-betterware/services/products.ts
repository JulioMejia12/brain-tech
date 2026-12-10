import { createProductService } from '@/app/lib/storefront/createProductService'
import { betterwareStoreConfig } from '../storeConfig'

export const BETTERWARE_NEGOCIO_ID = Number(betterwareStoreConfig.negocioId)

const service = createProductService(BETTERWARE_NEGOCIO_ID)

export const getBetterwareProducts = service.getProducts
export const getBetterwareProductById = service.getProductById
