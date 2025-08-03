import { Box, Flex, VStack, Text } from "@chakra-ui/react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../../firebase/firebase";
import useChat from "../../hooks/useChat";
import ChatList from "../../components/Sidebar/ChatList";
import ChatWindow from "../../components/Sidebar/ChatWindow";

const ChatsPage = () => {
	const [authUser] = useAuthState(auth);
	const {
		selectedChat,
		setSelectedChat,
		message,
		setMessage,
		messages,
		followedUsers,
		loadingMessages,
		showChat,
		setShowChat,
		imageFile,
		setImageFile,
		imagePreview,
		setImagePreview,
		uploadProgress,
		messagesEndRef,
		fileInputRef,
		handleSendMessage,
		handleDeleteChat,
		handleImageChange,
	} = useChat(authUser);

	return (
		<Flex h="100vh" p={4} gap={4} bg="bg">
			{/* Lista de conversaciones */}
			<Box
				w={{ base: showChat ? "0" : "100%", md: "300px" }}
				minW={{ base: showChat ? "0" : "100%", md: "300px" }}
				maxW={{ base: showChat ? "0" : "100%", md: "300px" }}
				display={{ base: showChat ? "none" : "block", md: "block" }}
				bg="card"
				borderRight={{ base: "none", md: "1px solid" }}
				borderColor={{ base: undefined, md: "border" }}
				pr={2}
				pl={2}
				borderRadius={8}
				transition="all 0.3s"
				boxShadow="chatlist_shadow"
			>
				<VStack align="stretch" spacing={2}>
					{followedUsers.length === 0 ? (
						<Text color="text">No sigues a ningún usuario.</Text>
					) : (
						<ChatList
							followedUsers={followedUsers}
							selectedChat={selectedChat}
							setSelectedChat={setSelectedChat}
							setShowChat={setShowChat}
						/>
					)}
				</VStack>
			</Box>

			{/* Área de chat */}
			<Flex
				flex={1}
				direction="column"
				justify="space-between"
				bg="card"
				borderRadius={8}
				p={4}
				border="1px solid"
				borderColor="border"
				display={{ base: showChat ? "flex" : "none", md: "flex" }}
				transition="all 0.3s"
				boxShadow="chatwindow_shadow"
			>
				<ChatWindow
					authUser={authUser}
					selectedChat={selectedChat}
					showChat={showChat}
					handleDeleteChat={handleDeleteChat}
					loadingMessages={loadingMessages}
					messages={messages}
					messagesEndRef={messagesEndRef}
					imageFile={imageFile}
					imagePreview={imagePreview}
					uploadProgress={uploadProgress}
					fileInputRef={fileInputRef}
					handleImageChange={handleImageChange}
					message={message}
					setMessage={setMessage}
					handleSendMessage={handleSendMessage}
					setImageFile={setImageFile}
					setImagePreview={setImagePreview}
					setShowChat={setShowChat}
				/>
			</Flex>
		</Flex>
	);
};

export default ChatsPage;
