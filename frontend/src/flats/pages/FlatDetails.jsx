import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { flatService } from '../../services/flat.service';
import { messageService } from '../../services/message.service';
import { useAuth } from '../../context/AuthContext';
import FlatForm from '../components/FlatForm';
import FlatGallery from '../components/FlatGallery';
import FlatInfo from '../components/FlatInfo';
import ContactOwnerForm from '../../components/ContactOwnerForm';
import { Skeleton } from '../../components/Skeleton';

export default function FlatDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const [isEditing, setIsEditing] = useState(false);
    const [messageMode, setMessageMode] = useState(false);

    const { data: flat, isLoading: isLoadingFlat } = useQuery({
        queryKey: ['flat', id],
        queryFn: async () => {
            const { data } = await flatService.getById(id);
            return data.content.flat;
        },
        onError: (error) => {
            if (error.response?.status === 404) {
                toast.error('Flat not found.');
                navigate('/flats');
            }
        }
    });

    const { data: isFavorite = false } = useQuery({
        queryKey: ['isFavoriteSingle', id],
        queryFn: async () => {
            const { data } = await flatService.getFavorites();
            const list = data.content.flats.data || [];
            return list.some(f => f.id === id);
        },
        enabled: !!user
    });

    const toggleFavoriteMutation = useMutation({
        mutationFn: async () => flatService.toggleFavorite(id, isFavorite),
        onSuccess: () => {
            queryClient.invalidateQueries(['isFavoriteSingle', id]);
            queryClient.invalidateQueries(['favoritesIdsList']);
            toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
        },
        onError: () => toast.error('Failed to update favorites.')
    });

    const deleteFlatMutation = useMutation({
        mutationFn: async () => flatService.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['flats']);
            toast.success('Flat deleted successfully.');
            navigate('/my-flats');
        },
        onError: () => toast.error('Failed to delete flat.')
    });

    const updateFlatMutation = useMutation({
        mutationFn: async ({ flatData, newImages }) => {
            await flatService.update(id, flatData);
            
            if (newImages && newImages.length > 0) {
                await Promise.all(newImages.map(img => 
                    flatService.uploadImage(id, img.file, img.isMain)
                ));
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['flat', id]);
            queryClient.invalidateQueries(['flats']);
            toast.success('Flat updated successfully.');
            setIsEditing(false);
        },
        onError: () => toast.error('Failed to update flat.')
    });

    const sendMessageMutation = useMutation({
        mutationFn: async (content) => messageService.initiateThread(id, content),
        onSuccess: () => {
            toast.success('Message sent to the owner!');
            setMessageMode(false);
        },
        onError: (error) => {
            const errorMsg = error.response?.data?.message || "Failed to send message.";
            toast.error(errorMsg);
        }
    });

    if (isLoadingFlat) {
        return (
            <div style={{ maxWidth: '900px', margin: '0 auto', background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <Skeleton height="500px" borderRadius="8px" style={{ marginBottom: '20px' }} />
                <Skeleton width="50%" height="40px" style={{ marginBottom: '10px' }} />
                <Skeleton width="30%" height="20px" style={{ marginBottom: '20px' }} />
                <Skeleton width="100%" height="100px" borderRadius="8px" style={{ marginBottom: '20px' }} />
                <Skeleton height="150px" />
            </div>
        );
    }

    if (!flat) return null;

    const currentUserId = user?.id || user?.userId || user?._id;
    const isOwner = Boolean(
        currentUserId && 
        flat.ownerId && 
        String(currentUserId).toLowerCase() === String(flat.ownerId).toLowerCase()
    );

    if (isEditing) {
        return (
            <div style={{ maxWidth: '800px', margin: '20px auto' }}>
                <FlatForm 
                    initialData={flat} 
                    onSubmit={(data) => updateFlatMutation.mutate(data)} 
                    onCancel={() => setIsEditing(false)} 
                />
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <FlatGallery images={flat.images} mainImage={flat.mainImage} isFavorite={isFavorite} onToggleFavorite={() => { if (!user) navigate('/login'); else toggleFavoriteMutation.mutate(); }} />
            <FlatInfo flat={flat} />
            <hr style={{ margin: '30px 0', border: '0', borderTop: '1px solid #e2e8f0' }} />

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                {isOwner ? (
                    <>
                        <button onClick={() => setIsEditing(true)} style={{ padding: '10px 24px', background: '#eab308', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Edit</button>
                        <button onClick={() => { if (window.confirm("Are you sure you want to delete this flat?")) deleteFlatMutation.mutate(); }} style={{ padding: '10px 24px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }} disabled={deleteFlatMutation.isPending}>{deleteFlatMutation.isPending ? 'Deleting...' : 'Delete'}</button>
                    </>
                ) : (
                    !messageMode && <button onClick={() => setMessageMode(true)} style={{ padding: '10px 24px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Contact</button>
                )}
            </div>
            
            {messageMode && !isOwner && <ContactOwnerForm onSend={(content) => sendMessageMutation.mutate(content)} onCancel={() => setMessageMode(false)} isSending={sendMessageMutation.isPending} />}
        </div>
    );
}