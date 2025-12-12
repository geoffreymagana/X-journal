
'use client';

import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Loader2, Search } from 'lucide-react';
import Image from 'next/image';

interface GiphyPickerProps {
  children: ReactNode;
  onSelectGif: (url: string) => void;
}

export function GiphyPicker({ children, onSelectGif }: GiphyPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [gifs, setGifs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchGifs = useCallback(async (query: string) => {
    if (!process.env.NEXT_PUBLIC_GIPHY_API_KEY || process.env.NEXT_PUBLIC_GIPHY_API_KEY === 'YOUR_GIPHY_API_KEY_HERE') {
      console.error('Giphy API key is not set. Make sure NEXT_PUBLIC_GIPHY_API_KEY is in your .env.local file and the development server is restarted.');
      return;
    }
    if (query.length < 2 && query.length > 0) {
      setGifs([]);
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = query
        ? `https://api.giphy.com/v1/gifs/search?api_key=${process.env.NEXT_PUBLIC_GIPHY_API_KEY}&q=${encodeURIComponent(query)}&limit=25&rating=g`
        : `https://api.giphy.com/v1/gifs/trending?api_key=${process.env.NEXT_PUBLIC_GIPHY_API_KEY}&limit=25&rating=g`;

      const response = await fetch(endpoint);
      const data = await response.json();
      setGifs(data.data || []);
    } catch (error) {
      console.error('Failed to fetch GIFs from Giphy:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      // Fetch trending GIFs when opened without a search
      if (!searchQuery) {
        fetchGifs('');
      }
    }
  }, [isOpen, searchQuery, fetchGifs]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (isOpen) {
        fetchGifs(searchQuery);
      }
    }, 500); // Debounce search

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery, fetchGifs, isOpen]);

  const handleSelect = (gif: any) => {
    const url = gif.images.fixed_width.url;
    onSelectGif(url);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <div className="p-2 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search GIFs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <ScrollArea className="h-72">
          {isLoading && (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          )}
          {!isLoading && gifs.length === 0 && searchQuery && (
             <div className="text-center text-muted-foreground text-sm py-8">
                No GIFs found for &quot;{searchQuery}&quot;
            </div>
          )}
          <div className="grid grid-cols-2 gap-1 p-1">
            {gifs.map((gif) => (
              <button
                key={gif.id}
                onClick={() => handleSelect(gif)}
                className="aspect-square relative overflow-hidden rounded-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <Image
                  src={gif.images.fixed_width.url}
                  alt={gif.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 150px"
                  className="object-cover"
                  unoptimized // Important for GIFs
                />
              </button>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
