// Utility functions for handling images

export const getImageSrc = (imagePath: string): string => {
  if (!imagePath) return '';
  
  // If it's already a data URL, return as is
  if (imagePath.startsWith('data:')) {
    return imagePath;
  }
  
  // If it's a web path starting with /, it's a public asset (prioritize web paths)
  if (imagePath.startsWith('/')) {
    return imagePath;
  }
  
  // If it's a local file path (C:\, D:\, etc), convert to file:// protocol
  if (imagePath.match(/^[A-Za-z]:\\/)) {
    return `file:///${imagePath.replace(/\\/g, '/')}`;
  }
  
  // Otherwise return as is
  return imagePath;
};

export const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
  const img = event.currentTarget;
  
  // Hide the broken image
  img.style.display = 'none';
  
  // Show the fallback placeholder
  const nextSibling = img.nextElementSibling as HTMLElement;
  if (nextSibling) {
    nextSibling.classList.remove('hidden');
  }
};

export const createImagePlaceholder = (className: string = '') => {
  return `
    <div class="flex items-center justify-center bg-gray-200 ${className}">
      <svg class="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
      </svg>
    </div>
  `;
};