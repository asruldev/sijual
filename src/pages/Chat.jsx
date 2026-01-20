import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { 
  Card, 
  List, 
  Input, 
  Button, 
  Typography, 
  Spin, 
  Empty, 
  Badge, 
  Space, 
  Modal, 
  Avatar,
  Tag,
  message,
  Select,
} from 'antd'
import { 
  SendOutlined, 
  CloseOutlined,
  UserOutlined,
  MessageOutlined,
  ArrowLeftOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  getConversations,
  getConversation,
  sendMessage,
  closeConversation,
} from '../services/adminApi'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

if (typeof dayjs.extend === 'function') {
  dayjs.extend(relativeTime)
}

const { Text } = Typography
const { TextArea } = Input

const Chat = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [messageText, setMessageText] = useState('')
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const messagesEndRef = useRef(null)
  const queryClient = useQueryClient()

  const { data: conversationsData, isLoading: conversationsLoading } = useQuery(
    ['conversations', searchText, statusFilter],
    () => getConversations({ 
      search: searchText || undefined,
      status: statusFilter || undefined,
    }),
    {
      select: (res) => ({
        data: res.data.data || [],
        meta: res.data.meta || {}
      }),
      refetchInterval: 5000, // Poll every 5 seconds
    }
  )

  const { data: conversationData, isLoading: conversationLoading } = useQuery(
    ['conversation', id],
    () => getConversation(id),
    {
      enabled: !!id,
      select: (res) => res.data.data,
      refetchInterval: 3000, // Poll every 3 seconds for messages
    }
  )

  const sendMessageMutation = useMutation(
    ({ conversationId, data }) => sendMessage(conversationId, data),
    {
      onSuccess: () => {
        setMessageText('')
        queryClient.invalidateQueries(['conversation', id])
        queryClient.invalidateQueries('conversations')
        scrollToBottom()
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal mengirim pesan')
      },
    }
  )

  const closeConversationMutation = useMutation(closeConversation, {
    onSuccess: () => {
      queryClient.invalidateQueries(['conversation', id])
      queryClient.invalidateQueries('conversations')
      message.success('Percakapan ditutup')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menutup percakapan')
    },
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [conversationData?.messages])

  const handleSendMessage = () => {
    if (!messageText.trim()) return

    sendMessageMutation.mutate({
      conversationId: id,
      data: { message: messageText.trim() },
    })
  }

  const handleCloseConversation = () => {
    Modal.confirm({
      title: 'Tutup Percakapan',
      content: 'Apakah Anda yakin ingin menutup percakapan ini?',
      onOk: () => {
        closeConversationMutation.mutate(id)
      },
    })
  }

  const handleSelectConversation = (conversationId) => {
    navigate(`/chat/${conversationId}`)
  }

  const conversations = conversationsData?.data || []
  const selectedConversation = conversationData?.conversation
  const messages = conversationData?.messages || []

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 120px)', gap: 0 }}>
      {/* Conversations List */}
      <div style={{ width: 350, borderRight: '1px solid #e0e0e0', background: '#fff', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #e0e0e0' }}>
          <Text strong style={{ fontSize: 18, display: 'block', marginBottom: 12 }}>Chat</Text>
          <Space direction="vertical" style={{ width: '100%' }} size="small">
            <Input
              placeholder="Cari percakapan..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
            <Select
              placeholder="Filter Status"
              value={statusFilter}
              onChange={setStatusFilter}
              allowClear
              style={{ width: '100%' }}
            >
              <Select.Option value="open">Terbuka</Select.Option>
              <Select.Option value="closed">Tertutup</Select.Option>
            </Select>
          </Space>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {conversationsLoading ? (
            <div style={{ padding: '40px', textAlign: 'center' }}>
              <Spin />
            </div>
          ) : !conversations || conversations.length === 0 ? (
            <div style={{ padding: '40px 16px', textAlign: 'center' }}>
              <Empty description="Belum ada percakapan" />
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => handleSelectConversation(conv.id)}
                style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid #f0f0f0',
                  cursor: 'pointer',
                  backgroundColor: id === conv.id ? '#e6f7ff' : '#fff',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (id !== conv.id) e.currentTarget.style.backgroundColor = '#f5f5f5'
                }}
                onMouseLeave={(e) => {
                  if (id !== conv.id) e.currentTarget.style.backgroundColor = '#fff'
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Badge count={conv.unread_count || 0} offset={[-2, 2]}>
                    <Avatar icon={<UserOutlined />} size={40} />
                  </Badge>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                      <Text strong style={{ fontSize: 14, display: 'block' }}>
                        {conv.user?.name || 'User'}
                      </Text>
                      {conv.status === 'closed' && (
                        <Tag color="default" size="small">Tertutup</Tag>
                      )}
                    </div>
                    <Text ellipsis style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>
                      {conv.subject || 'Percakapan'}
                    </Text>
                    {conv.last_message && (
                      <>
                        <Text ellipsis style={{ fontSize: 12, color: '#999', display: 'block', marginBottom: 4 }}>
                          {conv.last_message.message}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {dayjs(conv.last_message.created_at).fromNow()}
                        </Text>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
        {id ? (
          <>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #e0e0e0', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{ flex: 1 }}>
                  <Text strong style={{ fontSize: 16, display: 'block' }}>
                    {selectedConversation?.user?.name || 'User'}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                    {selectedConversation?.subject || 'Percakapan'}
                  </Text>
                  <Tag 
                    color={selectedConversation?.status === 'open' ? 'green' : 'default'} 
                    size="small"
                    style={{ marginTop: 4 }}
                  >
                    {selectedConversation?.status === 'open' ? 'Terbuka' : 'Tertutup'}
                  </Tag>
                </div>
              </div>
              {selectedConversation?.status === 'open' && (
                <Button
                  danger
                  size="small"
                  icon={<CloseOutlined />}
                  onClick={handleCloseConversation}
                  loading={closeConversationMutation.isLoading}
                >
                  Tutup
                </Button>
              )}
            </div>
            {conversationLoading ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Spin size="large" />
              </div>
            ) : (
              <>
                {/* Messages */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px', background: '#f5f5f5' }}>
                  {messages.length === 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <Empty description="Belum ada pesan" />
                    </div>
                  ) : (
                    <>
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          style={{
                            display: 'flex',
                            marginBottom: 12,
                            justifyContent: msg.sender_type === 'user' ? 'flex-start' : 'flex-end',
                          }}
                        >
                          <div
                            style={{
                              maxWidth: '75%',
                              padding: '10px 14px',
                              borderRadius: '18px',
                              background: msg.sender_type === 'user' ? '#fff' : '#1890ff',
                              color: msg.sender_type === 'user' ? '#000' : '#fff',
                              borderBottomLeftRadius: msg.sender_type === 'user' ? '4px' : '18px',
                              borderBottomRightRadius: msg.sender_type === 'user' ? '18px' : '4px',
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
                            }}
                          >
                            <div>{msg.message}</div>
                            <div style={{ fontSize: 11, marginTop: 4, opacity: 0.7 }}>
                              {dayjs(msg.created_at).format('HH:mm')}
                            </div>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </>
                  )}
                </div>

                {/* Message Input */}
                {selectedConversation?.status === 'open' && (
                  <div style={{ padding: '12px 16px', borderTop: '1px solid #e0e0e0', background: '#fff' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                      <TextArea
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Ketik pesan..."
                        autoSize={{ minRows: 1, maxRows: 4 }}
                        onPressEnter={(e) => {
                          if (!e.shiftKey) {
                            e.preventDefault()
                            handleSendMessage()
                          }
                        }}
                        style={{ flex: 1 }}
                      />
                      <Button
                        type="primary"
                        icon={<SendOutlined />}
                        onClick={handleSendMessage}
                        loading={sendMessageMutation.isLoading}
                        disabled={!messageText.trim()}
                        style={{ height: 'auto', padding: '8px 16px' }}
                      >
                        Kirim
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
            <Empty description="Pilih percakapan untuk memulai chat" />
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat



