import { useState } from 'react'
import { useQuery } from 'react-query'
import { Row, Col, Card, Statistic, Table, Spin, Button, Tag, Space, Select } from 'antd'
import {
  DollarOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  ShoppingOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  PlusOutlined,
  EyeOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getDashboard, getRecentOrders, getTopProducts, getLowStock, getProducts } from '../services/adminApi'
import dayjs from 'dayjs'

const Dashboard = () => {
  const navigate = useNavigate()
  const [dateRange, setDateRange] = useState('1-month') // Default: 1 bulan
  
  // Helper function to calculate date range
  const getDateRange = (range) => {
    const today = dayjs()
    let dateFrom, dateTo
    
    switch (range) {
      case '1-week':
        dateFrom = today.subtract(7, 'day').format('YYYY-MM-DD')
        dateTo = today.format('YYYY-MM-DD')
        break
      case '1-month':
        dateFrom = today.subtract(1, 'month').format('YYYY-MM-DD')
        dateTo = today.format('YYYY-MM-DD')
        break
      case '3-months':
        dateFrom = today.subtract(3, 'month').format('YYYY-MM-DD')
        dateTo = today.format('YYYY-MM-DD')
        break
      case '6-months':
        dateFrom = today.subtract(6, 'month').format('YYYY-MM-DD')
        dateTo = today.format('YYYY-MM-DD')
        break
      case '1-year':
        dateFrom = today.subtract(1, 'year').format('YYYY-MM-DD')
        dateTo = today.format('YYYY-MM-DD')
        break
      case 'all-time':
        // For all-time, we'll use a date far in the past
        // Backend will handle the filtering from this date
        dateFrom = '2000-01-01' // Start from year 2000
        dateTo = today.format('YYYY-MM-DD')
        break
      default:
        dateFrom = today.subtract(1, 'month').format('YYYY-MM-DD')
        dateTo = today.format('YYYY-MM-DD')
    }
    
    return { dateFrom, dateTo }
  }

  const { dateFrom, dateTo } = getDateRange(dateRange)
  
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    ['dashboard', dateFrom, dateTo],
    () => getDashboard({ 
      date_from: dateFrom,
      date_to: dateTo 
    }).then(res => res.data)
  )

  const { data: recentOrders, isLoading: ordersLoading } = useQuery(
    'recentOrders',
    () => getRecentOrders({ limit: 5 }).then(res => res.data)
  )

  const { data: topProducts, isLoading: productsLoading } = useQuery(
    'topProducts',
    () => getTopProducts({ limit: 5 }).then(res => res.data)
  )

  const { data: lowStock, isLoading: lowStockLoading } = useQuery(
    'lowStock',
    () => getLowStock({ limit: 5 }).then(res => res.data)
  )

  const { data: productsStats } = useQuery(
    'productsStats',
    () => getProducts({ limit: 1000 }).then(res => {
      const products = res.data.data || []
      const active = products.filter(p => p.status === 'active').length
      const inactive = products.filter(p => p.status === 'inactive').length
      const draft = products.filter(p => p.status === 'draft').length
      return { active, inactive, draft, total: products.length }
    })
  )

  const orderColumns = [
    {
      title: 'Order ID',
      dataIndex: 'order_id',
      key: 'order_id',
    },
    {
      title: 'Pelanggan',
      key: 'user',
      render: (_, record) => record.user?.name || '-',
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      render: (value) => `Rp ${value?.toLocaleString('id-ID')}`,
    },
    {
      title: 'Status',
      dataIndex: 'order_status',
      key: 'order_status',
      render: (status) => {
        const colors = {
          pending: 'orange',
          processing: 'blue',
          shipped: 'cyan',
          delivered: 'green',
          cancelled: 'red',
        }
        return <Tag color={colors[status]}>{status?.toUpperCase()}</Tag>
      },
    },
    {
      title: 'Tanggal',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
  ]

  const productColumns = [
    {
      title: 'Produk',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Terjual',
      dataIndex: 'total_sold',
      key: 'total_sold',
      align: 'center',
      render: (value) => value || 0,
    },
    {
      title: 'Pendapatan',
      dataIndex: 'revenue',
      key: 'revenue',
      align: 'right',
      render: (value) => `Rp ${value ? Number(value).toLocaleString('id-ID') : 0}`,
    },
  ]

  const lowStockColumns = [
    {
      title: 'Produk',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Stok',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock) => (
        <Tag color={stock <= 5 ? 'red' : stock <= 10 ? 'orange' : 'default'}>
          {stock || 0}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          active: 'green',
          inactive: 'default',
          draft: 'orange',
        }
        return <Tag color={colors[status]}>{status}</Tag>
      },
    },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/products`)}
        >
          Lihat
        </Button>
      ),
    },
  ]

  const recentProductsColumns = [
    {
      title: 'Produk',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Harga',
      dataIndex: 'price',
      key: 'price',
      render: (value) => `Rp ${value ? Number(value).toLocaleString('id-ID') : 0}`,
    },
    {
      title: 'Stok',
      dataIndex: 'stock',
      key: 'stock',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          active: 'green',
          inactive: 'default',
          draft: 'orange',
        }
        return <Tag color={colors[status]}>{status}</Tag>
      },
    },
  ]


  const stats = dashboardData?.statistics || dashboardData?.overview || dashboardData || {}

  if (dashboardLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0 }}>Dashboard</h1>
        <Select
          value={dateRange}
          onChange={setDateRange}
          style={{ width: 200 }}
        >
          <Select.Option value="1-week">1 Minggu</Select.Option>
          <Select.Option value="1-month">1 Bulan</Select.Option>
          <Select.Option value="3-months">3 Bulan</Select.Option>
          <Select.Option value="6-months">6 Bulan</Select.Option>
          <Select.Option value="1-year">1 Tahun</Select.Option>
          <Select.Option value="all-time">Selamanya</Select.Option>
        </Select>
      </div>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Pendapatan"
              value={stats?.data?.overview?.total_revenue?.value || stats?.data?.overview?.total_revenue || 0}
              prefix={<DollarOutlined />}
              suffix="Rp"
              valueStyle={{ color: '#3f8600' }}
              precision={0}
            />
            {stats?.data?.overview?.total_revenue?.change !== undefined && stats?.data?.overview?.total_revenue?.change !== null && stats?.data?.overview?.total_revenue?.change !== 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: stats?.data?.overview?.total_revenue?.change >= 0 ? '#3f8600' : '#cf1322' }}>
                {stats?.data?.overview?.total_revenue?.change >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                {' '}{Math.abs(stats?.data?.overview?.total_revenue?.change).toFixed(1)}% dari periode sebelumnya
              </div>
            )}
            {stats?.data?.overview?.total_revenue?.comparison !== undefined && stats?.data?.overview?.total_revenue?.comparison === 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: '#8c8c8c' }}>
                Tidak ada data periode sebelumnya
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Pesanan"
              value={stats?.data?.overview?.total_orders?.value || stats?.data?.overview?.total_orders || 0}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
            {stats?.data?.overview?.total_orders?.change !== undefined && stats?.data?.overview?.total_orders?.change !== null && stats?.data?.overview?.total_orders?.change !== 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: stats?.data?.overview?.total_orders?.change >= 0 ? '#3f8600' : '#cf1322' }}>
                {stats?.data?.overview?.total_orders?.change >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                {' '}{Math.abs(stats?.data?.overview?.total_orders?.change).toFixed(1)}% dari periode sebelumnya
              </div>
            )}
            {stats?.data?.overview?.total_orders?.comparison !== undefined && stats?.data?.overview?.total_orders?.comparison === 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: '#8c8c8c' }}>
                Tidak ada data periode sebelumnya
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Pelanggan"
              value={stats?.data?.overview?.total_customers?.value || stats?.data?.overview?.total_customers || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
            {stats?.data?.overview?.total_customers?.change !== undefined && stats?.data?.overview?.total_customers?.change !== null && stats?.data?.overview?.total_customers?.change !== 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: stats?.data?.overview?.total_customers?.change >= 0 ? '#3f8600' : '#cf1322' }}>
                {stats?.data?.overview?.total_customers?.change >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                {' '}{Math.abs(stats?.data?.overview?.total_customers?.change).toFixed(1)}% dari periode sebelumnya
              </div>
            )}
            {stats?.data?.overview?.total_customers?.comparison !== undefined && stats?.data?.overview?.total_customers?.comparison === 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: '#8c8c8c' }}>
                Tidak ada data periode sebelumnya
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Rata-rata Order"
              value={stats?.data?.overview?.average_order_value?.value || stats?.data?.overview?.average_order_value || 0}
              prefix={<DollarOutlined />}
              suffix="Rp"
              valueStyle={{ color: '#eb2f96' }}
              precision={0}
            />
            {stats?.data?.overview?.average_order_value?.change !== undefined && stats?.data?.overview?.average_order_value?.change !== null && stats?.data?.overview?.average_order_value?.change !== 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: stats?.data?.overview?.average_order_value?.change >= 0 ? '#3f8600' : '#cf1322' }}>
                {stats?.data?.overview?.average_order_value?.change >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                {' '}{Math.abs(stats?.data?.overview?.average_order_value?.change).toFixed(1)}% dari periode sebelumnya
              </div>
            )}
            {stats?.data?.overview?.average_order_value?.comparison !== undefined && stats?.data?.overview?.average_order_value?.comparison === 0 && (
              <div style={{ marginTop: 8, fontSize: '12px', color: '#8c8c8c' }}>
                Tidak ada data periode sebelumnya
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Product Management Section */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Card 
            title="Manajemen Produk" 
            extra={
              <Space>
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />}
                  onClick={() => navigate('/products')}
                >
                  Kelola Produk
                </Button>
              </Space>
            }
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Total Produk"
                    value={productsStats?.total || stats?.data?.overview?.total_products || 0}
                    prefix={<ShoppingOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Aktif"
                    value={productsStats?.active || 0}
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Nonaktif"
                    value={productsStats?.inactive || 0}
                    valueStyle={{ color: '#8c8c8c' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Draft"
                    value={productsStats?.draft || 0}
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={8}>
          <Card 
            title="Produk Terlaris" 
            extra={
              <Button 
                type="link" 
                size="small"
                onClick={() => navigate('/products')}
              >
                Lihat Semua
              </Button>
            }
          >
            {productsLoading ? (
              <Spin />
            ) : (
              <Table
                dataSource={Array.isArray(topProducts?.data) ? topProducts.data : Array.isArray(topProducts) ? topProducts : []}
                columns={productColumns}
                rowKey={(record, index) => record?.id || index}
                pagination={false}
                size="small"
              />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title={
              <Space>
                <WarningOutlined style={{ color: '#ff4d4f' }} />
                Stok Menipis
              </Space>
            }
            extra={
              <Button 
                type="link" 
                size="small"
                onClick={() => navigate('/products')}
              >
                Lihat Semua
              </Button>
            }
          >
            {lowStockLoading ? (
              <Spin />
            ) : (
              <Table
                dataSource={Array.isArray(lowStock?.data) ? lowStock.data : Array.isArray(lowStock) ? lowStock : []}
                columns={lowStockColumns}
                rowKey={(record, index) => record?.id || index}
                pagination={false}
                size="small"
              />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Pesanan Terbaru">
            {ordersLoading ? (
              <Spin />
            ) : (
              <Table
                dataSource={Array.isArray(recentOrders?.data) ? recentOrders.data : Array.isArray(recentOrders) ? recentOrders : []}
                columns={orderColumns}
                rowKey={(record, index) => record?.id || index}
                pagination={false}
                size="small"
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard

