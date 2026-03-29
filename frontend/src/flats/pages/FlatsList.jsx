import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { flatService } from '../../services/flat.service';
import Pagination from '../../components/Pagination';
import FlatsFilter from '../components/FlatsFilter';
import FlatCard from '../components/FlatCard';
import { FlatCardSkeleton } from '../../components/Skeleton';

export default function FlatsList({ endpointType = 'all' }) {
    const queryClient = useQueryClient();
    
    const [page, setPage] = useState(1);
    const [filters, setFilters] = useState({
        city: '', streetName: '', minPrice: '', maxPrice: '', 
        minArea: '', maxArea: '', sort: 'newest'
    });

    useEffect(() => {
        setPage(1);
        setFilters({
            city: '', streetName: '', minPrice: '', maxPrice: '', minArea: '', maxArea: '', sort: 'newest'
        });
    }, [endpointType]);

    const { data: flatsData, isLoading: isLoadingFlats, isError } = useQuery({
        queryKey: ['flats', endpointType, page, filters],
        queryFn: async () => {
            const params = new URLSearchParams();
            params.append('page', page);
            
            if (filters.city) params.append('city', filters.city);
            if (filters.streetName) params.append('streetName', filters.streetName);
            if (filters.minPrice) params.append('minPrice', filters.minPrice);
            if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
            if (filters.minArea) params.append('minArea', filters.minArea);
            if (filters.maxArea) params.append('maxArea', filters.maxArea);

            if (filters.sort) {
                switch (filters.sort) {
                    case 'newest':
                        params.append('sortBy', 'createdAt');
                        params.append('sortOrder', 'desc');
                        break;
                    case 'price_asc':
                        params.append('sortBy', 'rentPrice');
                        params.append('sortOrder', 'asc');
                        break;
                    case 'price_desc':
                        params.append('sortBy', 'rentPrice');
                        params.append('sortOrder', 'desc');
                        break;
                    case 'area_asc':
                        params.append('sortBy', 'areaSize');
                        params.append('sortOrder', 'asc');
                        break;
                    case 'area_desc':
                        params.append('sortBy', 'areaSize');
                        params.append('sortOrder', 'desc');
                        break;
                    case 'city_asc':
                        params.append('sortBy', 'city');
                        params.append('sortOrder', 'asc');
                        break;
                    default:
                        params.append('sortBy', 'createdAt');
                        params.append('sortOrder', 'desc');
                }
            }

            let response;
            if (endpointType === 'mine') response = await flatService.getMine(params);
            else if (endpointType === 'favorites') response = await flatService.getFavorites(params);
            else response = await flatService.getAll(params);

            return response.data.content.flats;
        },
        keepPreviousData: true
    });

    if (isError) {
        toast.error('Failed to load flats.');
    }

    const { data: favoritesIds = new Set() } = useQuery({
        queryKey: ['favoritesIdsList'],
        queryFn: async () => {
            const { data } = await flatService.getFavorites();
            const list = data.content.flats.data || [];
            return new Set(list.map(f => f.id));
        },
        enabled: endpointType !== 'favorites'
    });

    const toggleFavoriteMutation = useMutation({
        mutationFn: async ({ flatId, isFavorite }) => {
            await flatService.toggleFavorite(flatId, isFavorite);
            return { flatId, isFavorite };
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries(['favoritesIdsList']);
            queryClient.invalidateQueries(['isFavoriteSingle']);
            if (endpointType === 'favorites') {
                queryClient.invalidateQueries(['flats', 'favorites']);
            }
            toast.success(data.isFavorite ? 'Removed from favorites' : 'Added to favorites');
        },
        onError: () => {
            toast.error('Failed to update favorites.');
        }
    });

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setPage(1); 
    };

    const handlePageChange = (newPage) => {
        setPage(newPage);
        window.scrollTo(0, 0); 
    };

    const flats = flatsData?.data || [];
    const totalPages = flatsData?.meta?.lastPage || 1;
    const totalItems = flatsData?.meta?.total || 0;

    const getPageTitle = () => {
        if (endpointType === 'mine') return 'My Flats';
        if (endpointType === 'favorites') return 'My Favorites';
        return 'Explore Flats';
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                <h2 style={{ margin: 0, color: '#1e293b' }}>{getPageTitle()}</h2>
                <span style={{ color: '#64748b', fontWeight: 'bold' }}>{totalItems} results</span>
            </div>

            {endpointType !== 'favorites' && (
                <FlatsFilter 
                    currentFilters={filters} 
                    onFilterChange={handleFilterChange} 
                    onClear={handleFilterChange} 
                />
            )}

            {isLoadingFlats ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {Array.from({ length: 6 }).map((_, i) => <FlatCardSkeleton key={i} />)}
                </div>
            ) : flats.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ color: '#334155' }}>No flats found.</h3>
                    <p style={{ color: '#64748b' }}>Try adjusting your filters or search criteria.</p>
                </div>
            ) : (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                        {flats.map(flat => (
                            <FlatCard 
                                key={flat.id}
                                flat={flat}
                                isFavorite={endpointType === 'favorites' ? true : favoritesIds.has(flat.id)}
                                onFavoriteToggle={(id, currentIsFav) => toggleFavoriteMutation.mutate({ flatId: id, isFavorite: currentIsFav })}
                            />
                        ))}
                    </div>

                    <Pagination 
                        currentPage={page} 
                        totalPages={totalPages} 
                        onPageChange={handlePageChange} 
                    />
                </>
            )}
        </div>
    );
}