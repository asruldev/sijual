import { useState } from 'react'
import { useQuery } from 'react-query'
import {
  Card,
  Row,
  Col,
  DatePicker,
  Button,
  Table,
  Select,
  Space,
} from 'antd'
import {
  DownloadOutlined,
} from '@ant-design/icons'
import {
  getSalesReport,
  getProductsReport,
  getCustomersReport,
  exportReport,
} from '../services/adminApi'
import dayjs from 'dayjs'

const Reports = () => {
  const [dateRange, setDateRange] = useState([dayjs().subtract(30, 'days'), dayjs()])
  const [reportType, setReportType] = useState('sales')

  const { data, isLoading, error } = useQuery(
    ['reports', reportType, dateRange],
    () => {
      const params = {
        start_date: dateRange[0]?.format('YYYY-MM-DD'),
        end_date: dateRange[1]?.format('YYYY-MM-DD'),
      }
      
      switch (reportType) {
        case 'sales':
          return getSalesReport(params).then(res => res.data)
        case 'products':
          return getProductsReport(params).then(res => res.data)
        case 'customers':
          return getCustomersReport(params).then(res => res.data)
        default:
          return getSalesReport(params).then(res => res.data)
      }
    },
    { enabled: !!dateRange[0] && !!dateRange[1] }
  )

  const handleExport = async () => {
    try {
      const params = {
        type: reportType,
        start_date: dateRange[0]?.format('YYYY-MM-DD'),
        end_date: dateRange[1]?.format('YYYY-MM-DD'),
      }
      const response = await exportReport(params)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `report-${reportType}-${dayjs().format('YYYY-MM-DD')}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  const salesColumns = [
    { 
      title: 'Tanggal', 
      dataIndex: 'date', 
      key: 'date',
      render: (date) => date ? dayjs(date).format('DD/MM/YYYY') : '-'
    },
    { 
      title: 'Total Pesanan', 
      dataIndex: 'total_orders', 
      key: 'total_orders',
      render: (val) => val || 0
    },
    { 
      title: 'Total Pendapatan', 
      dataIndex: 'revenue', 
      key: 'revenue', 
      render: (val) => val ? `Rp ${Number(val).toLocaleString('id-ID')}` : 'Rp 0'
    },
  ]

  const productColumns = [
    { title: 'Produk', dataIndex: 'name', key: 'name' },
    { 
      title: 'Terjual', 
      dataIndex: 'quantity_sold', 
      key: 'quantity_sold',
      render: (val) => val || 0
    },
    { 
      title: 'Pendapatan', 
      dataIndex: 'revenue', 
      key: 'revenue', 
      render: (val) => val ? `Rp ${Number(val).toLocaleString('id-ID')}` : 'Rp 0'
    },
  ]

  const customerColumns = [
    { title: 'Pelanggan', dataIndex: 'name', key: 'name' },
    { 
      title: 'Total Pesanan', 
      dataIndex: 'total_orders', 
      key: 'total_orders',
      render: (val) => val || 0
    },
    { 
      title: 'Total Belanja', 
      dataIndex: 'total_spent', 
      key: 'total_spent', 
      render: (val) => val ? `Rp ${Number(val).toLocaleString('id-ID')}` : 'Rp 0'
    },
  ]

  const getColumns = () => {
    switch (reportType) {
      case 'sales':
        return salesColumns
      case 'products':
        return productColumns
      case 'customers':
        return customerColumns
      default:
        return salesColumns
    }
  }

  return (
    <div>
      <h1>Laporan</h1>
      
      <Card style={{ marginBottom: 24 }}>
        <Space>
          <Select
            value={reportType}
            onChange={setReportType}
            style={{ width: 200 }}
          >
            <Select.Option value="sales">Laporan Penjualan</Select.Option>
            <Select.Option value="products">Laporan Produk</Select.Option>
            <Select.Option value="customers">Laporan Pelanggan</Select.Option>
          </Select>
          
          <DatePicker.RangePicker
            value={dateRange}
            onChange={setDateRange}
          />
          
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExport}
          >
            Export
          </Button>
        </Space>
      </Card>

      <Card>
        <Table
          columns={getColumns()}
          dataSource={Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []}
          rowKey={(record, index) => record?.id || index}
          loading={isLoading}
          pagination={false}
          locale={{
            emptyText: 'Tidak ada data'
          }}
        />
      </Card>
    </div>
  )
}

export default Reports

