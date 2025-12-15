"use client";
import React from 'react';
import DocumentCheckerForm from '@/components/documentchecker';

export default function DocumentsPage() {
    return (
        <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="md:flex md:items-center md:justify-between mb-8">
                <div className="min-w-0 flex-1">
                    <h2 className="text-2xl font-bold leading-7 text-gray-900 dark:text-white sm:truncate sm:text-3xl sm:tracking-tight">
                        My Documents
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Upload and manage your required documents for admission and visa processing.
                    </p>
                </div>
            </div>

            <DocumentCheckerForm />
        </div>
    );
}
