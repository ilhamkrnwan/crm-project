'use client';

import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { idr } from '@/lib/mock';
import { monthlySales, topProducts } from '../mock';

function StatCard({
  label,
  value,
  trend
}: {
  label: string;
  value: string;
  trend?: number;
}) {
  const up = (trend ?? 0) >= 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-muted-foreground text-sm font-medium'>{label}</CardTitle>
        <div className='flex items-center justify-between gap-2'>
          <div className='text-2xl font-bold'>{value}</div>
          {trend !== undefined && (
            <Badge variant='secondary' className='gap-1'>
              {up ? (
                <Icons.trendingUp className='size-3' />
              ) : (
                <Icons.trendingDown className='size-3' />
              )}
              {up ? '+' : ''}
              {trend}%
            </Badge>
          )}
        </div>
      </CardHeader>
    </Card>
  );
}

const compact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });

export function ReportsView() {
  const stats = useMemo(() => {
    const totalRevenue = monthlySales.reduce((s, m) => s + m.revenue, 0);
    const totalOrders = monthlySales.reduce((s, m) => s + m.orders, 0);
    const last = monthlySales[monthlySales.length - 1].revenue;
    const prev = monthlySales[monthlySales.length - 2].revenue;
    const growth = Math.round(((last - prev) / prev) * 100);
    return {
      revenue: idr(totalRevenue),
      orders: totalOrders,
      avg: idr(Math.round(totalRevenue / totalOrders)),
      growth
    };
  }, []);

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard label='Total pendapatan' value={stats.revenue} />
        <StatCard label='Total pesanan' value={String(stats.orders)} />
        <StatCard label='Rata-rata nilai' value={stats.avg} />
        <StatCard label='Pertumbuhan' value={`${stats.growth}%`} trend={stats.growth} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pendapatan bulanan</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width='100%' height={300}>
            <AreaChart data={monthlySales} margin={{ left: 8, right: 8, top: 8 }}>
              <defs>
                <linearGradient id='revFill' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='var(--primary)' stopOpacity={0.35} />
                  <stop offset='95%' stopColor='var(--primary)' stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
              <XAxis
                dataKey='month'
                tickLine={false}
                axisLine={false}
                stroke='var(--muted-foreground)'
                fontSize={12}
              />
              <YAxis
                tickFormatter={(v) => compact.format(v as number)}
                tickLine={false}
                axisLine={false}
                stroke='var(--muted-foreground)'
                fontSize={12}
                width={48}
              />
              <Tooltip
                cursor={{ stroke: 'var(--border)' }}
                contentStyle={{
                  background: 'var(--popover)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  color: 'var(--popover-foreground)'
                }}
                formatter={(v) => idr(v as number)}
              />
              <Area
                type='monotone'
                dataKey='revenue'
                stroke='var(--primary)'
                strokeWidth={2}
                fill='url(#revFill)'
                name='Pendapatan'
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Produk terlaris</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width='100%' height={300}>
            <BarChart
              data={topProducts}
              layout='vertical'
              margin={{ left: 8, right: 16, top: 8 }}
            >
              <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' horizontal={false} />
              <XAxis
                type='number'
                tickFormatter={(v) => compact.format(v as number)}
                tickLine={false}
                axisLine={false}
                stroke='var(--muted-foreground)'
                fontSize={12}
              />
              <YAxis
                type='category'
                dataKey='name'
                tickLine={false}
                axisLine={false}
                stroke='var(--muted-foreground)'
                fontSize={12}
                width={140}
              />
              <Tooltip
                cursor={{ fill: 'var(--muted)' }}
                contentStyle={{
                  background: 'var(--popover)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  color: 'var(--popover-foreground)'
                }}
                formatter={(v) => idr(v as number)}
              />
              <Bar dataKey='revenue' fill='var(--primary)' radius={[0, 4, 4, 0]} name='Pendapatan' />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
