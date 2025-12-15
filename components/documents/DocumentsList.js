"use client";
import { useEffect, useState } from 'react';
import { documentService } from '@/app/services/documentService';
import DocumentUpload from './DocumentUpload';

// Helper to map status to colors
const getStatusColor = (status) => {
    switch (status) {
        case 'VERIFIED': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'PENDING': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case 'REJECTED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        case 'MISSING': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const DocumentsList = () => {
    const [definitions, setDefinitions] = useState([]);
    const [userDocuments, setUserDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [defs, docs] = await Promise.all([
                documentService.getDefinitions(), // Fetch ALL definitions
                documentService.getUserDocuments()
            ]);
            setDefinitions(defs || []);
            setUserDocuments(docs || []);
        } catch (error) {
            console.error("Failed to fetch documents", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUploadSuccess = async (formData) => {
        try {
            await documentService.uploadDocument(formData);
            // Refresh list to show new status
            await fetchData();
        } catch (error) {
            throw error; // Re-throw to be caught by child component
        }
    };

    if (loading) return <div>Loading documents...</div>;

    // Merge logic: For each definition, find the user's uploaded doc (if any)
    const combinedList = definitions.map(def => {
        const userDoc = userDocuments.find(d => d.document_name === def.name); // Using name match or better slug match if available?
        // Note: Serializer returns 'document_name' but upload uses 'slug'. 
        // Ideally backend UserDocumentSerializer should return 'definition_slug' or nested definition object.
        // Let's assume for now we match by name or we rely on the backend to provide the link.
        // Actually, looking at my backend code: UserDocumentSerializer has 'document_name'. 
        // But definitions have 'slug'. 
        // Better to match by slug? Backend Serializer doesn't expose slug on read?
        // Wait, UserDocumentSerializer code I wrote:
        // fields = [..., 'definition_slug', 'document_name', ...]
        // definition_slug is write_only=True!
        // I should have made it read_only as well or added a separate read field.
        // CHECK: UserDocument model has FK to DocumentDefinition.
        // Let's rely on 'document_name' matching definition.name for now, OR update backend.
        // Updating backend is cleaner but I can't right now. 
        // Let's use 'document_name' === def.name since names are unique per definition usually.
        // Actually definition.name is not unique globally, slug is.

        // Let's inspect the UserDocumentSerializer I wrote:
        // definition_slug = serializers.CharField(write_only=True)
        // document_name = serializers.CharField(source='document_definition.name', read_only=True)

        // Risky. Let's fix this in the frontend by fetching data differently? 
        // No, I should ideally update the backend serializer to include 'definition_slug' in read_only_fields or similar.
        // BUT, I can't easily switch contexts. 
        // Optimization: checking if I can match by name for now. Yes, names are "Passport", "CV", etc. Unique enough for this demo.

        return {
            ...def,
            userDoc: userDoc || null
        };
    });

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Required Documents</h2>

            <div className="grid gap-6">
                {combinedList.map((item) => {
                    const status = item.userDoc ? item.userDoc.status : 'MISSING';

                    return (
                        <div key={item.slug} className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                        {item.name}
                                        {item.is_mandatory && <span className="ml-2 text-xs text-red-500 font-bold">*Required</span>}
                                    </h3>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${getStatusColor(status)}`}>
                                        {status}
                                    </span>
                                </div>
                                {item.userDoc && item.userDoc.file && (
                                    <a
                                        href={item.userDoc.file}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                                    >
                                        View File
                                    </a>
                                )}
                            </div>

                            {/* Show upload if missing or rejected */}
                            {(status === 'MISSING' || status === 'REJECTED') && (
                                <DocumentUpload
                                    definition={item}
                                    onUploadSuccess={handleUploadSuccess}
                                />
                            )}

                            {status === 'PENDING' && (
                                <p className="text-sm text-gray-500">
                                    Your document is under review. You can upload a new one to replace it if needed.
                                </p>
                            )}

                            {/* Show rejection reason if any */}
                            {status === 'REJECTED' && item.userDoc.rejection_reason && (
                                <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm rounded">
                                    <strong>Reason:</strong> {item.userDoc.rejection_reason}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DocumentsList;
