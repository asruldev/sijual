import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Table,
  Button,
  Space,
  Input,
  Select,
  Tag,
  message,
  Modal,
  Descriptions,
  Image,
  Form,
} from 'antd'
import {
  EyeOutlined,
  SearchOutlined,
  FileImageOutlined,
} from '@ant-design/icons'
import {
  getOrders,
  getOrder,
  updateOrderStatus,
  updateOrderPaymentStatus,
} from '../services/adminApi'
import dayjs from 'dayjs'

const Orders = () => {
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isDetailVisible, setIsDetailVisible] = useState(false)
  const [isTrackingModalVisible, setIsTrackingModalVisible] = useState(false)
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState(null)
  const [form] = Form.useForm()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['orders', searchText, statusFilter],
    () => getOrders({ search: searchText, order_status: statusFilter }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  const { data: orderDetail } = useQuery(
    ['order', selectedOrder],
    () => getOrder(selectedOrder).then(res => res.data.data || res.data),
    { enabled: !!selectedOrder && isDetailVisible }
  )

  // Fetch order detail for tracking modal
  const { data: trackingOrderDetail } = useQuery(
    ['order', pendingStatusUpdate?.id],
    () => getOrder(pendingStatusUpdate?.id).then(res => res.data.data || res.data),
    { enabled: !!pendingStatusUpdate?.id && isTrackingModalVisible }
  )

  const statusMutation = useMutation(
    ({ id, data }) => updateOrderStatus(id, data),
    {
      onSuccess: () => {
        message.success('Status pesanan berhasil diperbarui!')
        queryClient.invalidateQueries('orders')
        queryClient.invalidateQueries(['order', pendingStatusUpdate?.id])
        setIsTrackingModalVisible(false)
        setPendingStatusUpdate(null)
        form.resetFields()
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui status pesanan')
      },
    }
  )

  const paymentStatusMutation = useMutation(
    ({ id, data }) => updateOrderPaymentStatus(id, data),
    {
      onSuccess: () => {
        message.success('Status pembayaran berhasil diperbarui!')
        queryClient.invalidateQueries('orders')
      },
    }
  )

  const handleViewDetail = (id) => {
    setSelectedOrder(id)
    setIsDetailVisible(true)
  }

  const handleStatusChange = (id, status) => {
    // If status is 'shipped', show modal to input tracking number
    if (status === 'shipped') {
      setPendingStatusUpdate({ id, status })
      setIsTrackingModalVisible(true)
      form.resetFields()
    } else {
      // For other statuses, update directly
      statusMutation.mutate({ id, data: { order_status: status } })
    }
  }

  const handleTrackingSubmit = () => {
    form.validateFields().then((values) => {
      if (pendingStatusUpdate) {
        statusMutation.mutate({
          id: pendingStatusUpdate.id,
          data: {
            order_status: pendingStatusUpdate.status,
            tracking_number: values.tracking_number
          }
        })
      }
    }).catch((err) => {
      console.error('Validation failed:', err)
    })
  }

  const handlePaymentStatusChange = (id, status) => {
    paymentStatusMutation.mutate({ id, data: { payment_status: status } })
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'orange',
      processing: 'blue',
      shipped: 'cyan',
      delivered: 'green',
      cancelled: 'red',
    }
    return colors[status] || 'default'
  }

  const getPaymentStatusColor = (status) => {
    const colors = {
      pending: 'orange',
      paid: 'green',
      failed: 'red',
      refunded: 'purple',
    }
    return colors[status] || 'default'
  }

  const columns = [
    {
      title: 'ID Pesanan',
      dataIndex: 'order_id',
      key: 'order_id',
    },
    {
      title: 'Invoice',
      dataIndex: 'invoice_number',
      key: 'invoice_number',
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
      render: (value) => `Rp ${value?.toLocaleString('id-ID')}`,
    },
    {
      title: 'Status Pesanan',
      dataIndex: 'order_status',
      key: 'order_status',
      render: (status, record) => (
        <Space>
          <Tag color={getStatusColor(status)}>
            {status?.toUpperCase()}
          </Tag>
          <Select
            value={status}
            onChange={(value) => handleStatusChange(record.id, value)}
            style={{ width: 120 }}
            size="small"
          >
            <Select.Option value="pending">Pending</Select.Option>
            <Select.Option value="processing">Processing</Select.Option>
            <Select.Option value="shipped">Shipped</Select.Option>
            <Select.Option value="delivered">Delivered</Select.Option>
            <Select.Option value="cancelled">Cancelled</Select.Option>
          </Select>
        </Space>
      ),
    },
    {
      title: 'Status Pembayaran',
      key: 'payment_status',
      render: (_, record) => {
        const paymentStatus = record.payment?.payment_status || 'pending'
        return (
          <Space>
            <Tag color={getPaymentStatusColor(paymentStatus)}>
              {paymentStatus?.toUpperCase()}
            </Tag>
            <Select
              value={paymentStatus}
              onChange={(value) => handlePaymentStatusChange(record.id, value)}
              style={{ width: 120 }}
              size="small"
            >
              <Select.Option value="pending">Pending</Select.Option>
              <Select.Option value="paid">Paid</Select.Option>
              <Select.Option value="failed">Failed</Select.Option>
              <Select.Option value="refunded">Refunded</Select.Option>
            </Select>
          </Space>
        )
      },
    },
    {
      title: 'Tanggal',
      dataIndex: 'transaction_date',
      key: 'transaction_date',
      render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record.id)}
        >
          Detail
        </Button>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>Pesanan</h1>
        <Space>
          <Input
            placeholder="Cari pesanan..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Select
            placeholder="Filter Status"
            value={statusFilter}
            onChange={setStatusFilter}
            allowClear
            style={{ width: 150 }}
          >
            <Select.Option value="pending">Pending</Select.Option>
            <Select.Option value="processing">Processing</Select.Option>
            <Select.Option value="shipped">Shipped</Select.Option>
            <Select.Option value="delivered">Delivered</Select.Option>
            <Select.Option value="cancelled">Cancelled</Select.Option>
          </Select>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={Array.isArray(data?.data) ? data.data : []}
        rowKey="id"
        loading={isLoading}
        pagination={{
          total: data?.pagination?.total || data?.meta?.total || 0,
          pageSize: data?.pagination?.limit || data?.meta?.limit || 10,
          current: data?.pagination?.page || data?.meta?.page || 1,
        }}
      />

      <Modal
        title="Detail Pesanan"
        open={isDetailVisible}
        onCancel={() => {
          setIsDetailVisible(false)
          setSelectedOrder(null)
        }}
        footer={null}
        width={800}
      >
        {orderDetail && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="Order ID">{orderDetail.order_id}</Descriptions.Item>
              <Descriptions.Item label="Invoice Number">{orderDetail.invoice_number}</Descriptions.Item>
              <Descriptions.Item label="Pelanggan">{orderDetail.user?.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{orderDetail.user?.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{orderDetail.user?.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="Tanggal Pesanan">
                {dayjs(orderDetail.transaction_date).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Status Pesanan">
                <Tag color={getStatusColor(orderDetail.order_status)}>
                  {orderDetail.order_status?.toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Status Pembayaran">
                <Tag color={getPaymentStatusColor(orderDetail.payment?.payment_status)}>
                  {orderDetail.payment?.payment_status?.toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Subtotal">
                Rp {orderDetail.subtotal?.toLocaleString('id-ID')}
              </Descriptions.Item>
              <Descriptions.Item label="Diskon">
                Rp {orderDetail.discount?.toLocaleString('id-ID') || 0}
              </Descriptions.Item>
              <Descriptions.Item label="Ongkir">
                Rp {orderDetail.shipping_cost?.toLocaleString('id-ID') || 0}
              </Descriptions.Item>
              <Descriptions.Item label="Total">
                <strong>Rp {orderDetail.total?.toLocaleString('id-ID')}</strong>
              </Descriptions.Item>
              {orderDetail.notes && (
                <Descriptions.Item label="Catatan" span={2}>
                  {orderDetail.notes}
                </Descriptions.Item>
              )}
            </Descriptions>

            {orderDetail.address && (
              <div style={{ marginTop: 24 }}>
                <h3>Alamat Pengiriman</h3>
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Nama Alamat">{orderDetail.address.name}</Descriptions.Item>
                  <Descriptions.Item label="Alamat Lengkap">
                    {orderDetail.address.address}
                  </Descriptions.Item>
                  <Descriptions.Item label="Kecamatan">{orderDetail.address.district}</Descriptions.Item>
                  <Descriptions.Item label="Kota">{orderDetail.address.city}</Descriptions.Item>
                  <Descriptions.Item label="Provinsi">{orderDetail.address.province}</Descriptions.Item>
                  <Descriptions.Item label="Kode Pos">{orderDetail.address.postal_code}</Descriptions.Item>
                </Descriptions>
              </div>
            )}

            {orderDetail.payment && (
              <div style={{ marginTop: 24 }}>
                <h3>Informasi Pembayaran</h3>
                <Descriptions bordered column={2}>
                  <Descriptions.Item label="Metode Pembayaran">
                    {orderDetail.payment.method?.toUpperCase() || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Tag color={getPaymentStatusColor(orderDetail.payment.payment_status)}>
                      {orderDetail.payment.payment_status?.toUpperCase()}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Jumlah">
                    Rp {orderDetail.payment.amount?.toLocaleString('id-ID')}
                  </Descriptions.Item>
                  {orderDetail.payment.transaction_id && (
                    <Descriptions.Item label="Transaction ID">
                      {orderDetail.payment.transaction_id}
                    </Descriptions.Item>
                  )}
                  {orderDetail.payment.paid_at && (
                    <Descriptions.Item label="Tanggal Bayar">
                      {dayjs(orderDetail.payment.paid_at).format('DD/MM/YYYY HH:mm')}
                    </Descriptions.Item>
                  )}
                  {orderDetail.payment.expired_at && (
                    <Descriptions.Item label="Expired At">
                      {dayjs(orderDetail.payment.expired_at).format('DD/MM/YYYY HH:mm')}
                    </Descriptions.Item>
                  )}
                  {orderDetail.payment.transfer_proof_url && (
                    <Descriptions.Item label="Bukti Transfer" span={2}>
                      <div style={{ marginTop: 8 }}>
                        <Image
                          width={200}
                          src={orderDetail.payment.transfer_proof_url}
                          alt="Bukti Transfer"
                          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
                          style={{ borderRadius: 4, border: '1px solid #d9d9d9' }}
                        />
                        <div style={{ marginTop: 8 }}>
                          <Button
                            type="link"
                            icon={<FileImageOutlined />}
                            onClick={() => window.open(orderDetail.payment.transfer_proof_url, '_blank')}
                          >
                            Buka di Tab Baru
                          </Button>
                        </div>
                      </div>
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </div>
            )}

            {orderDetail.shipping && (
              <div style={{ marginTop: 24 }}>
                <h3>Informasi Pengiriman</h3>
                <Descriptions bordered column={2}>
                  <Descriptions.Item label="Kurir">
                    {orderDetail.shipping.courier?.toUpperCase() || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Layanan">
                    {orderDetail.shipping.service || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Tag color={getStatusColor(orderDetail.shipping.shipping_status)}>
                      {orderDetail.shipping.shipping_status?.toUpperCase()}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Ongkir">
                    Rp {orderDetail.shipping.cost?.toLocaleString('id-ID') || 0}
                  </Descriptions.Item>
                  {orderDetail.shipping.tracking_number && (
                    <Descriptions.Item label="Nomor Resi">
                      {orderDetail.shipping.tracking_number}
                    </Descriptions.Item>
                  )}
                  {orderDetail.shipping.estimated_delivery && (
                    <Descriptions.Item label="Estimasi Pengiriman">
                      {dayjs(orderDetail.shipping.estimated_delivery).format('DD/MM/YYYY')}
                    </Descriptions.Item>
                  )}
                  {orderDetail.shipping.delivered_at && (
                    <Descriptions.Item label="Tanggal Diterima">
                      {dayjs(orderDetail.shipping.delivered_at).format('DD/MM/YYYY HH:mm')}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </div>
            )}

            <div style={{ marginTop: 24 }}>
              <h3>Item Pesanan ({orderDetail.items_count || 0} item)</h3>
              <Table
                dataSource={Array.isArray(orderDetail?.items) ? orderDetail.items : []}
                rowKey="id"
                pagination={false}
                columns={[
                  {
                    title: 'Produk',
                    key: 'product',
                    render: (_, record) => (
                      <div>
                        <div style={{ fontWeight: 500 }}>{record.name}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>SKU: {record.sku_id}</div>
                      </div>
                    ),
                  },
                  {
                    title: 'Quantity',
                    dataIndex: 'quantity',
                    key: 'quantity',
                    align: 'center',
                  },
                  {
                    title: 'Harga Satuan',
                    dataIndex: 'price',
                    key: 'price',
                    align: 'right',
                    render: (price) => `Rp ${price?.toLocaleString('id-ID')}`,
                  },
                  {
                    title: 'Subtotal',
                    dataIndex: 'subtotal',
                    key: 'subtotal',
                    align: 'right',
                    render: (subtotal) => `Rp ${subtotal?.toLocaleString('id-ID')}`,
                  },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Tracking Number Modal */}
      <Modal
        title="Masukkan Nomor Resi Pengiriman"
        open={isTrackingModalVisible}
        onOk={handleTrackingSubmit}
        onCancel={() => {
          setIsTrackingModalVisible(false)
          setPendingStatusUpdate(null)
          form.resetFields()
        }}
        okText="Simpan"
        cancelText="Batal"
        confirmLoading={statusMutation.isLoading}
        width={600}
      >
        {trackingOrderDetail?.shipping && (
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ marginBottom: 12 }}>Informasi Pengiriman</h4>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Kurir">
                {trackingOrderDetail.shipping.courier?.toUpperCase() || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Layanan">
                {trackingOrderDetail.shipping.service || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Ongkir">
                Rp {trackingOrderDetail.shipping.cost?.toLocaleString('id-ID') || 0}
              </Descriptions.Item>
              {trackingOrderDetail.shipping.estimated_delivery && (
                <Descriptions.Item label="Estimasi Pengiriman">
                  {dayjs(trackingOrderDetail.shipping.estimated_delivery).format('DD/MM/YYYY')}
                </Descriptions.Item>
              )}
              {trackingOrderDetail.address && (
                <Descriptions.Item label="Alamat Pengiriman">
                  <div>
                    <div>{trackingOrderDetail.address.address}</div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                      {trackingOrderDetail.address.district}, {trackingOrderDetail.address.city}, {trackingOrderDetail.address.province} {trackingOrderDetail.address.postal_code}
                    </div>
                  </div>
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}

        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="tracking_number"
            label="Nomor Resi"
            rules={[
              { required: true, message: 'Nomor resi wajib diisi' },
              { whitespace: true, message: 'Nomor resi tidak boleh kosong' }
            ]}
          >
            <Input
              placeholder="Masukkan nomor resi pengiriman"
              autoFocus
            />
          </Form.Item>
          <div style={{ color: '#666', fontSize: '12px' }}>
            Status pesanan akan diubah menjadi "Shipped" setelah nomor resi diisi.
          </div>
        </Form>
      </Modal>
    </div>
  )
}

export default Orders

