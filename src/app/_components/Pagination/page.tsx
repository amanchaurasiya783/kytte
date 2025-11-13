import React, { useState } from 'react'

const Pagination = ({ itemsPerPage, arrayLength }: { itemsPerPage: number, arrayLength: number }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = Math.ceil(arrayLength / itemsPerPage);
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    return (
        <div className="flex justify-between items-center p-4 bg-gray-50 border-t">
            <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className={`px-3 py-1 text-sm font-medium rounded-md ${currentPage === 1
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-blue-600 hover:text-blue-800"
                    }`}
            >
                Previous
            </button>

            <p className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
            </p>

            <button
                disabled={currentPage === totalPages}
                onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                className={`px-3 py-1 text-sm font-medium rounded-md ${currentPage === totalPages
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-blue-600 hover:text-blue-800"
                    }`}
            >
                Next
            </button>
        </div>
    )
}

export default Pagination