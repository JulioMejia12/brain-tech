'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { Product } from '../products/types'
import type { ProductSortValue } from '../../components/catalog/ProductFilters'

function parsePrice(value: string) {
    const parsed = Number(value.replace(/[^0-9.-]/g, ''))
    return Number.isNaN(parsed) ? 0 : parsed
}

function sortProductsByOrder(items: Product[], sortOrder: ProductSortValue) {
    const arr = items.slice()
    switch (sortOrder) {
        case 'az':
            return arr.sort((a, b) => a.name.localeCompare(b.name, 'es'))
        case 'za':
            return arr.sort((a, b) => b.name.localeCompare(a.name, 'es'))
        case 'price_asc':
            return arr.sort((a, b) => parsePrice(a.price) - parsePrice(b.price))
        case 'price_desc':
            return arr.sort((a, b) => parsePrice(b.price) - parsePrice(a.price))
        default:
            return arr
    }
}

export function useProductCatalog(products: Product[], options?: { defaultCategory?: string }) {
    const defaultCategory = options?.defaultCategory?.trim()
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const queryParam = searchParams.get('q') ?? ''
    const [searchInput, setSearchInput] = useState(queryParam)
    const rawSearchQuery = searchInput.trim()
    const searchQuery = rawSearchQuery.toLowerCase()
    const [sortOrder, setSortOrder] = useState<ProductSortValue>('az')
    const [selectedCategory, setSelectedCategory] = useState(() => {
        if (defaultCategory) {
            const match = products.find(
                (product) => (product.category || '').trim().toLowerCase() === defaultCategory.toLowerCase(),
            )?.category
            if (match) return match
        }
        return 'Todos'
    })
    const [pagination, setPagination] = useState({ key: '', count: 15 })
    const [expandedBeyondDefault, setExpandedBeyondDefault] = useState(false)
    const searchDebounceRef = useRef<number | null>(null)
    const lastPushedQueryRef = useRef<string | null>(null)

    useEffect(() => {
        if (lastPushedQueryRef.current !== null && queryParam === lastPushedQueryRef.current) {
            return
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSearchInput(queryParam)
    }, [queryParam])

    useEffect(() => {
        return () => {
            if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
        }
    }, [])

    const isDefaultCategory = useCallback((category: string) =>
        Boolean(defaultCategory) && category.trim().toLowerCase() === defaultCategory!.toLowerCase(), [defaultCategory])

    const hasDefaultCategoryProducts = Boolean(defaultCategory) && products.some((product) => isDefaultCategory(product.category || ''))
    const isDefaultLandingMode =
        hasDefaultCategoryProducts && isDefaultCategory(selectedCategory) && !expandedBeyondDefault && !searchQuery

    const handleSearchChange = (value: string) => {
        setSearchInput(value)
        if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
        searchDebounceRef.current = window.setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString())
            if (value) params.set('q', value)
            else params.delete('q')
            lastPushedQueryRef.current = value
            router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`, { scroll: false })
        }, 300)
    }

    const handleCategoryChange = (value: string) => {
        setSelectedCategory(value)
        setExpandedBeyondDefault(false)
        setPagination({ key: `${value}|${rawSearchQuery}|${sortOrder}`, count: 15 })
    }

    const categories = useMemo(() => {
        const set = new Set(products.map((product) => product.category || 'Otros'))
        if (defaultCategory) set.add(defaultCategory)
        return ['Todos', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))]
    }, [products, defaultCategory])

    const baseFilteredProducts = useMemo(() => products.filter((product) => (
        !searchQuery || [product.name, product.description, product.category]
            .some((value) => value.toLowerCase().includes(searchQuery))
    )), [products, searchQuery])

    const allSortedProducts = useMemo(
        () => sortProductsByOrder(baseFilteredProducts, sortOrder),
        [baseFilteredProducts, sortOrder],
    )

    const paginationKey = `${selectedCategory}|${rawSearchQuery}|${sortOrder}`
    const visibleCount = pagination.key === paginationKey ? pagination.count : 15

    const { visibleProducts, resultCount, hasMoreProducts } = useMemo(() => {
        if (isDefaultLandingMode) {
            const defaultProducts = allSortedProducts.filter((product) => isDefaultCategory(product.category || ''))
            const otherProducts = allSortedProducts.filter((product) => !isDefaultCategory(product.category || ''))
            return {
                visibleProducts: defaultProducts,
                resultCount: defaultProducts.length,
                hasMoreProducts: otherProducts.length > 0,
            }
        }

        if (expandedBeyondDefault && defaultCategory && selectedCategory === 'Todos' && !searchQuery) {
            const defaultProducts = allSortedProducts.filter((product) => isDefaultCategory(product.category || ''))
            const otherProducts = allSortedProducts.filter((product) => !isDefaultCategory(product.category || ''))
            const visibleOthers = otherProducts.slice(0, visibleCount)
            return {
                visibleProducts: [...defaultProducts, ...visibleOthers],
                resultCount: allSortedProducts.length,
                hasMoreProducts: otherProducts.length > visibleCount,
            }
        }

        const filteredProducts = selectedCategory === 'Todos'
            ? allSortedProducts
            : allSortedProducts.filter((product) => isDefaultCategory(selectedCategory)
                ? isDefaultCategory(product.category || '')
                : product.category === selectedCategory)

        return {
            visibleProducts: filteredProducts.slice(0, visibleCount),
            resultCount: filteredProducts.length,
            hasMoreProducts: filteredProducts.length > visibleCount,
        }
    }, [allSortedProducts, selectedCategory, visibleCount, isDefaultLandingMode, expandedBeyondDefault, defaultCategory, searchQuery, isDefaultCategory])

    const handleLoadMore = () => {
        if (isDefaultLandingMode) {
            setExpandedBeyondDefault(true)
            setSelectedCategory('Todos')
            setPagination({ key: `Todos|${rawSearchQuery}|${sortOrder}`, count: 15 })
            return
        }
        if (expandedBeyondDefault && defaultCategory && selectedCategory === 'Todos' && !searchQuery) {
            setPagination({ key: paginationKey, count: visibleCount + 15 })
            return
        }
        setPagination({ key: paginationKey, count: visibleCount + 15 })
    }

    return {
        rawSearchQuery,
        searchInput,
        sortOrder,
        selectedCategory,
        categories,
        visibleProducts,
        resultCount,
        hasMoreProducts,
        setSortOrder,
        handleSearchChange,
        handleCategoryChange,
        handleLoadMore,
    }
}
