import { dashboard, login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="POS System - Galle Picture Palace" />
            <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Card className="w-full max-w-md shadow-lg">
                    <CardHeader className="text-center space-y-2">
                        <CardTitle className="text-3xl font-bold">
                            Galle Picture Palace
                        </CardTitle>
                        <CardDescription className="text-base">
                            POS System Portal
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {auth.user ? (
                            <>
                                <p className="text-center text-sm text-muted-foreground mb-4">
                                    Welcome back, {auth.user.name}
                                </p>
                                <div className="flex flex-col gap-3">
                                    <Link href={dashboard()} className="w-full">
                                        <Button className="w-full" size="lg">
                                            Go to Dashboard
                                        </Button>
                                    </Link>
                                    <Link href="/pos" className="w-full">
                                        <Button variant="outline" className="w-full" size="lg">
                                            Open POS
                                        </Button>
                                    </Link>
                                </div>
                            </>
                        ) : (
                            <>
                                <p className="text-center text-sm text-muted-foreground mb-4">
                                    Sign in to access the system
                                </p>
                                <div className="flex flex-col gap-3">
                                    <Link href={login()} className="w-full">
                                        <Button className="w-full" size="lg">
                                            Log in
                                        </Button>
                                    </Link>
                                    {canRegister && (
                                        <Link href={register()} className="w-full">
                                            <Button variant="outline" className="w-full" size="lg">
                                                Register
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
