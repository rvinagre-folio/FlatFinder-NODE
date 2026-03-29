import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import FlatForm from '../components/FlatForm';
import { flatService } from '../../services/flat.service';

export default function CreateFlat() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async ({ flatData, newImages }) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const { data } = await flatService.create(flatData);
            const newFlatId = data.content.flat.id;

            if (newImages && newImages.length > 0) {
                await Promise.all(newImages.map(img => 
                    flatService.uploadImage(newFlatId, img.file, img.isMain)
                ));
            }
            
            queryClient.invalidateQueries(['flats']);
            toast.success('Flat created successfully!');
            navigate(`/flats/${newFlatId}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error creating flat.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '20px auto', background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h1 style={{ marginTop: 0, color: '#1e293b', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' }}>Add New Flat</h1>
            <FlatForm 
                onSubmit={handleSubmit} 
                onCancel={() => navigate('/my-flats')} 
                isSubmitting={isSubmitting}
            />
        </div>
    );
}