import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Bell, Check, CheckCheck, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Notifications', href: '/notifications' },
];

interface Notification {
    id: string;
    data: {
        message: string;
        type?: string;
    };
    created_at: string;
    read_at: string | null;
}

interface Props {
    notifications: {
        data: Notification[];
        links: any[];
    };
}

export default function NotificationIndex({ notifications }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifications" />

            <div className="container mx-auto p-4 max-w-4xl">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
                        <p className="text-muted-foreground">View all your system alerts and messages.</p>
                    </div>
                    {/* Add mark all read button here if desired via form helper */}
                </div>

                <div className="space-y-4">
                    {notifications.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
                            <Bell className="h-12 w-12 text-muted-foreground/50 mb-3" />
                            <h3 className="text-lg font-semibold">No notifications</h3>
                            <p className="text-muted-foreground">You're all caught up!</p>
                        </div>
                    ) : (
                        notifications.data.map((notification) => (
                            <Card key={notification.id} className={`transition-colors ${!notification.read_at ? 'bg-muted/30 border-primary/20' : ''}`}>
                                <CardContent className="p-4 flex items-start gap-4">
                                    <div className={`mt-1 h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${!notification.read_at ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                                        <Bell className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <p className={`text-sm ${!notification.read_at ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                                            {notification.data.message}
                                        </p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Clock className="h-3 w-3" />
                                            <span>{new Date(notification.created_at).toLocaleString()}</span>
                                            {notification.read_at && (
                                                <span className="flex items-center gap-1 text-green-600/70 ml-2">
                                                    <CheckCheck className="h-3 w-3" />
                                                    Read
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                {/* Pagination (Simple) */}
                {notifications.links.length > 3 && (
                    <div className="flex items-center justify-center gap-2 mt-8">
                        {notifications.links.map((link, i) => (
                            <Button
                                key={i}
                                variant={link.active ? "default" : "outline"}
                                size="sm"
                                disabled={!link.url}
                                asChild={!!link.url}
                                className={!link.url ? "opacity-50 cursor-not-allowed" : ""}
                            >
                                {link.url ? (
                                    <Link href={link.url} dangerouslySetInnerHTML={{ __html: link.label }} />
                                ) : (
                                    <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                )}
                            </Button>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
