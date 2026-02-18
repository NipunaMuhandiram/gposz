import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Link } from '@inertiajs/react';

interface Notification {
    id: string;
    data: {
        message: string;
        type?: string;
    };
    created_at: string;
    read_at: string | null;
}

export function NotificationDropdown() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    // Track the timestamp of the latest toasted notification to prevent duplicates/ghosts
    const [lastToastTime, setLastToastTime] = useState<number>(Date.now());

    const getCsrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const fetchNotifications = async (isInitial = false) => {
        try {
            // Polling endpoint only fetches unread (or recent)
            const response = await fetch(route('notifications.unread'), {
                headers: {
                    'Accept': 'application/json',
                }
            });
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();

            setNotifications(data.notifications);
            setUnreadCount(data.unread_count);

            if (isInitial && data.notifications.length > 0) {
                // Set baseline to the most recent notification's time so we don't toast existing ones
                setLastToastTime(new Date(data.notifications[0].created_at).getTime());
            }
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    };

    useEffect(() => {
        // Initial fetch
        fetchNotifications(true);

        const interval = setInterval(async () => {
            try {
                const response = await fetch(route('notifications.unread'), {
                    headers: {
                        'Accept': 'application/json',
                    }
                });
                if (!response.ok) return;
                const data = await response.json();

                if (data.notifications.length > 0) {
                    const latest = data.notifications[0];
                    const latestTime = new Date(latest.created_at).getTime();

                    // Only toast if strictly NEWER than the last toasted time
                    if (latestTime > lastToastTime) {
                        toast(latest.data.message);
                        setLastToastTime(latestTime);
                    }
                }

                setNotifications(data.notifications);
                setUnreadCount(data.unread_count);
            } catch (error) {
                console.error('Polling error', error);
            }

        }, 10800000); // Poll every 3 hours

        return () => clearInterval(interval);
    }, [lastToastTime]);

    const markAsRead = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();

        // Optimistic update: Remove immediately from list
        setNotifications(prev => prev.filter(n => n.id !== id));
        setUnreadCount(prev => Math.max(0, prev - 1));

        try {
            await fetch(route('notifications.markAsRead', id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                }
            });
        } catch (error) {
            console.error('Failed to mark as read', error);
        }
    };

    const markAllAsRead = async () => {
        // Optimistic update
        setNotifications([]);
        setUnreadCount(0);

        try {
            await fetch(route('notifications.markAllAsRead'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                }
            });
        } catch (error) {
            console.error('Failed to mark all as read', error);
        }
    };

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-9 w-9">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-1 ring-white dark:ring-slate-950" />
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                        <Button variant="ghost" size="sm" className="text-xs h-auto py-1" onClick={markAllAsRead}>
                            Clear all
                        </Button>
                    )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <ScrollArea className="h-[300px]">
                    {notifications.length === 0 ? (
                        <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                            <Bell className="h-8 w-8 opacity-20" />
                            <span>No new notifications</span>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <DropdownMenuItem
                                key={notification.id}
                                className="flex flex-col items-start gap-1 p-3 cursor-pointer"
                                onClick={(e) => markAsRead(notification.id, e)}
                            >
                                <div className="flex justify-between w-full">
                                    <span className="text-sm font-medium leading-none">{notification.data.message}</span>
                                </div>
                                <span className="text-xs text-muted-foreground mt-1">
                                    {new Date(notification.created_at).toLocaleString()}
                                </span>
                            </DropdownMenuItem>
                        ))
                    )}
                </ScrollArea>
                <DropdownMenuSeparator />
                <div className="p-2">
                    <Link
                        href={route('notifications.index')}
                        className="flex w-full items-center justify-center gap-2 rounded-md bg-secondary py-2 text-sm font-medium hover:bg-secondary/80 transition-colors"
                    >
                        View all history
                        <ExternalLink className="h-3 w-3" />
                    </Link>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
