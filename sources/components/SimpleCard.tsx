import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StyleProp, ViewStyle } from 'react-native';

interface SimpleCardProps {
    title?: string;
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    className?: string;
}

export const SimpleCard = React.memo(({ title, children, style, className }: SimpleCardProps) => {
    return (
        <Card className={className} style={style}>
            {title && (
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                </CardHeader>
            )}
            <CardContent>
                {children}
            </CardContent>
        </Card>
    );
});








