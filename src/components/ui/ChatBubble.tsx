import React from 'react'
import ReactMarkdown from 'react-markdown'
import { cn } from '../../lib/utils'
import { Bot, User, MapPin } from 'lucide-react'
import { PlacePhotoCard } from './PlacePhotoCard'
import type { PlacePhoto, ContentBlock } from '../../lib/types'

interface ChatBubbleProps {
    message: string
    isBot?: boolean
    timestamp?: string
    isTyping?: boolean
    isTravelTyping?: boolean
    placePhotos?: PlacePhoto[]
    contentBlocks?: ContentBlock[]
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
    message,
    isBot = false,
    timestamp,
    isTyping = false,
    isTravelTyping = false,
    placePhotos,
    contentBlocks
}) => {
    return (
        <div className={cn(
            "flex w-full mb-4 px-2",
            isBot ? "justify-start" : "justify-end"
        )}>
            <div className={cn(
                "flex max-w-[90%] md:max-w-[75%] min-w-0",
                isBot ? "flex-row" : "flex-row-reverse"
            )}>
                {/* Avatar */}
                <div className={cn(
                    "flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center shadow-sm mt-auto mb-1",
                    isBot ? "bg-primary text-white mr-2" : "bg-gray-200 text-gray-500 ml-2"
                )}>
                    {isBot ? <Bot size={18} /> : <User size={18} />}
                </div>

                {/* Bubble */}
                <div className="flex flex-col min-w-0">
                    <div
                        className={cn(
                            "p-3 rounded-bubble shadow-sm text-sm md:text-base leading-relaxed relative",
                            isBot
                                ? "bg-white text-gray-800 rounded-bl-sm border border-gray-100"
                                : "bg-primary text-white rounded-br-sm"
                        )}
                        style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                    >
                        {isTyping ? (
                            isTravelTyping ? (
                                <div className="flex items-center gap-2 py-0.5 px-1">
                                    <MapPin
                                        size={14}
                                        className="animate-pulse flex-shrink-0"
                                        style={{ color: '#f97316' }}
                                    />
                                    <span className="text-gray-500 text-xs font-medium">Analizando viaje</span>
                                    <div className="flex space-x-0.5 items-center">
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex space-x-1 h-5 items-center px-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                </div>
                            )
                        ) : (
                            <div className="whitespace-pre-wrap">
                                {contentBlocks && contentBlocks.length > 0 ? (
                                    <div className="space-y-4">
                                        {contentBlocks.map((block, i) => {
                                            // Find photo matching this block
                                            const placePhoto = block.mapsUrl
                                                ? placePhotos?.find(pp => pp.url === block.mapsUrl)
                                                : block.placeQuery
                                                    ? placePhotos?.find(pp => pp.query === block.placeQuery)
                                                    : undefined;

                                            return (
                                                <div key={i}>
                                                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-a:text-primary prose-a:underline hover:prose-a:opacity-80">
                                                        <ReactMarkdown
                                                            components={{
                                                                a: ({ href, children }) => (
                                                                    <a
                                                                        href={href}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            const topWindow = window.top || window.parent || window;
                                                                            if (href) topWindow.open(href, "_blank", "noopener,noreferrer");
                                                                        }}
                                                                        className={isBot ? "text-primary font-medium underline" : "text-white underline"}
                                                                    >
                                                                        {children}
                                                                    </a>
                                                                )
                                                            }}
                                                        >
                                                            {block.text}
                                                        </ReactMarkdown>
                                                    </div>
                                                    {placePhoto && (
                                                        <PlacePhotoCard
                                                            url={placePhoto.url}
                                                            photoUrl={placePhoto.photoUrl}
                                                            placeName={placePhoto.placeName}
                                                            loading={placePhoto.loading}
                                                        />
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-a:text-primary prose-a:underline">
                                        <ReactMarkdown
                                            components={{
                                                a: ({ href, children }) => (
                                                    <a
                                                        href={href}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            const topWindow = window.top || window.parent || window;
                                                            if (href) topWindow.open(href, "_blank", "noopener,noreferrer");
                                                        }}
                                                        className={isBot ? "text-primary font-medium underline" : "text-white underline"}
                                                    >
                                                        {children}
                                                    </a>
                                                )
                                            }}
                                        >
                                            {message}
                                        </ReactMarkdown>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    {timestamp && (
                        <span className={cn(
                            "text-[10px] text-gray-400 mt-1 px-1",
                            isBot ? "text-left" : "text-right"
                        )}>
                            {timestamp}
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}
