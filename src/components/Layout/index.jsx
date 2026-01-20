import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Badge, Button } from 'antd'
import {
  DashboardOutlined,
  ShoppingOutlined,
  AppstoreOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  StarOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  BarChartOutlined,
  SettingOutlined,
  EnvironmentOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  BarcodeOutlined,
  GiftOutlined,
  QuestionCircleOutlined,
  MessageOutlined,
  TagOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '../../store/authStore'
import './index.css'

const { Header, Sider, Content } = Layout

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { admin, logout } = useAuthStore()

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/products',
      icon: <ShoppingOutlined />,
      label: 'Produk',
    },
    {
      key: '/sku-management',
      icon: <BarcodeOutlined />,
      label: 'Manajemen SKU',
    },
    {
      key: '/bundle-sku',
      icon: <GiftOutlined />,
      label: 'Bundle SKU',
    },
    {
      key: '/categories',
      icon: <AppstoreOutlined />,
      label: 'Kategori',
    },
    {
      key: '/orders',
      icon: <ShoppingCartOutlined />,
      label: 'Pesanan',
    },
    {
      key: '/users',
      icon: <UserOutlined />,
      label: 'Pengguna',
    },
    {
      key: '/reviews',
      icon: <StarOutlined />,
      label: 'Ulasan',
    },
    {
      key: '/flash-sales',
      icon: <ThunderboltOutlined />,
      label: 'Flash Sale',
    },
    {
      key: '/vouchers',
      icon: <TagOutlined />,
      label: 'Voucher',
    },
    {
      key: '/static-pages',
      icon: <FileTextOutlined />,
      label: 'Halaman Statis',
    },
    {
      key: '/faqs',
      icon: <QuestionCircleOutlined />,
      label: 'FAQ',
    },
    {
      key: '/chat',
      icon: <MessageOutlined />,
      label: 'Chat',
    },
    {
      key: '/reports',
      icon: <BarChartOutlined />,
      label: 'Laporan',
    },
    {
      key: '/locations',
      icon: <EnvironmentOutlined />,
      label: 'Lokasi',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: 'Pengaturan',
    },
  ]

  const handleMenuClick = ({ key }) => {
    navigate(key)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const userMenuItems = [
    {
      key: 'profile',
      label: 'Profil',
      icon: <UserOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Keluar',
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ]

  return (
    <Layout className="admin-layout">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="admin-sider"
        width={250}
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          height: '100vh',
        }}
      >
        <div className="admin-logo">
          {!collapsed ? (
            <h2 style={{ color: '#fff', margin: 0 }}>Admin Panel</h2>
          ) : (
            <h2 style={{ color: '#fff', margin: 0, fontSize: '20px' }}>AP</h2>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header className="admin-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: '16px', width: 64, height: 64, color: '#fff' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Badge count={0}>
              <Button
                type="text"
                icon={<BellOutlined />}
                style={{ fontSize: '18px', color: '#fff' }}
              />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                <span style={{ color: '#fff' }}>{admin?.name || 'Admin'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content className="admin-content">
          <div>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default AdminLayout

