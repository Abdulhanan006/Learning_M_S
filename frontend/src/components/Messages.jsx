import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Messages.css';

const Messages = () => {
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            const token = localStorage.getItem('token');
            const userId = localStorage.getItem('userId');

            // Mock conversations for now
            const mockConversations = [
                {
                    id: 1,
                    name: 'Dr. John Smith',
                    lastMessage: 'Please submit your assignment by Friday',
                    timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
                    unread: 2,
                    messages: [
                        {
                            id: 1,
                            sender: 'Dr. John Smith',
                            text: 'Hello, how are you doing with the course?',
                            timestamp: new Date(Date.now() - 7200000).toLocaleTimeString(),
                        },
                        {
                            id: 2,
                            sender: 'You',
                            text: 'I am doing well, thanks for asking!',
                            timestamp: new Date(Date.now() - 5400000).toLocaleTimeString(),
                        },
                        {
                            id: 3,
                            sender: 'Dr. John Smith',
                            text: 'Please submit your assignment by Friday',
                            timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
                        },
                    ],
                },
                {
                    id: 2,
                    name: 'Sarah Johnson',
                    lastMessage: 'See you in class tomorrow!',
                    timestamp: new Date(Date.now() - 86400000).toLocaleTimeString(),
                    unread: 0,
                    messages: [
                        {
                            id: 1,
                            sender: 'Sarah Johnson',
                            text: 'Hi! Did you understand the lecture?',
                            timestamp: new Date(Date.now() - 86400000).toLocaleTimeString(),
                        },
                    ],
                },
            ];

            setConversations(mockConversations);
            if (mockConversations.length > 0) {
                setSelectedConversation(mockConversations[0]);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching conversations:', error);
            setLoading(false);
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (message.trim() === '' || !selectedConversation) {
            return;
        }

        const newMessage = {
            id: selectedConversation.messages.length + 1,
            sender: 'You',
            text: message,
            timestamp: new Date().toLocaleTimeString(),
        };

        const updatedConversation = {
            ...selectedConversation,
            messages: [...selectedConversation.messages, newMessage],
            lastMessage: message,
        };

        setSelectedConversation(updatedConversation);

        const updatedConversations = conversations.map((conv) =>
            conv.id === updatedConversation.id ? updatedConversation : conv
        );

        setConversations(updatedConversations);
        setMessage('');
    };

    if (loading) {
        return <div className="loading">Loading messages...</div>;
    }

    return (
        <div className="messages-container">
            <div className="messages-header">
                <h1>Messages</h1>
                <button className="btn-back" onClick={() => navigate('/dashboard')}>
                    ← Back to Dashboard
                </button>
            </div>

            <div className="messages-content">
                <aside className="conversations-list">
                    <h2>Conversations</h2>
                    {conversations.map((conv) => (
                        <div
                            key={conv.id}
                            className={`conversation-item ${selectedConversation?.id === conv.id ? 'active' : ''}`}
                            onClick={() => setSelectedConversation(conv)}
                        >
                            <div className="conv-info">
                                <h3>{conv.name}</h3>
                                <p>{conv.lastMessage}</p>
                            </div>
                            <div className="conv-meta">
                                <span className="conv-time">{conv.timestamp}</span>
                                {conv.unread > 0 && (
                                    <span className="unread-badge">{conv.unread}</span>
                                )}
                            </div>
                        </div>
                    ))}
                </aside>

                <main className="chat-area">
                    {selectedConversation ? (
                        <>
                            <div className="chat-header">
                                <h2>{selectedConversation.name}</h2>
                            </div>

                            <div className="messages-list">
                                {selectedConversation.messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`message ${msg.sender === 'You' ? 'sent' : 'received'}`}
                                    >
                                        <div className="message-content">
                                            <p>{msg.text}</p>
                                            <span className="message-time">{msg.timestamp}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form className="message-input-form" onSubmit={handleSendMessage}>
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="message-input"
                                />
                                <button type="submit" className="btn-send">
                                    Send
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="no-conversation">
                            <p>Select a conversation to start messaging</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Messages;
