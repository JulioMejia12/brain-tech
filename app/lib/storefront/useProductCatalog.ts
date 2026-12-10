'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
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
    const rawSearchQuery = searchParams.get('q')?.trim() ?? ''
    const searchQuery = rawSearchQuery.toLowerCase()
    const [searchInput, setSearchInput] = useState(rawSearchQuery)
    const [sortOrder, setSortOrder] = useState<ProductSortValue>('az')
    const [selectedCategory, setSelectedCategory] = useState(() => {
        if (defaultCategory) {
            const match = products.find(
                (product) => (product.category || '').trim().toLowerCase() === defaultCategory.toLowerCase(),
            )?.category
            return match || 'Todos'
        }
        return 'Todos'
    })
    const [pagination, setPagination] = useState({ key: '', count: 15 })
    const searchDebounceRef = useRef<number | null>(null)

    useEffect(() => {
        setSearchInput(rawSearchQuery)
    }, [rawSearchQuery])

    useEffect(() => {
        return () => {
            if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
        }
    }, [])

    const handleSearchChange = (value: string) => {
        setSearchInput(value)
        if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
        searchDebounceRef.current = window.setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString())
            if (value.trim()) params.set('q', value)
            else params.delete('q')
            router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`, { scroll: false })
        }, 300)
    }

    const handleCategoryChange = (value: string) => {
        setSelectedCategory(value)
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
        const filteredProducts = selectedCategory === 'Todos'
            ? allSortedProducts
            : allSortedProducts.filter((product) => product.category === selectedCategory)

        return {
            visibleProducts: filteredProducts.slice(0, visibleCount),
            resultCount: filteredProducts.length,
            hasMoreProducts: filteredProducts.length > visibleCount,
        }
    }, [allSortedProducts, selectedCategory, visibleCount])

    const handleLoadMore = () => {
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
