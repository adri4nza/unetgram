import { Box, Heading, Flex, VStack, Avatar, Text, Input, IconButton, Spinner } from "@chakra-ui/react";
import { useAuthState } from "react-firebase-hooks/auth";
import { ArrowForwardIcon, ArrowBackIcon } from "@chakra-ui/icons";
import { auth } from "../../firebase/firebase";
import useChat from "../../hooks/useChat";
import { MdDelete } from "react-icons/md";
import { MdImage } from "react-icons/md";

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
			>
				<Heading size="sm" mb={4} ml={6} mt={4} color="text">Chats</Heading>
				<VStack align="stretch" spacing={2}>
					{followedUsers.length === 0 ? (
						<Text color="text">No sigues a ningún usuario.</Text>
					) : followedUsers.map((conv) => (
						<Flex
							key={conv.uid}
							align="center"
							gap={3}
							p={2}
							borderRadius={8}
							bg={selectedChat?.uid === conv.uid ? "primary" : "transparent"}
							cursor="pointer"
							_hover={selectedChat?.uid !== conv.uid ? { bg: "hover" } : {}}
							onClick={() => {
								setSelectedChat(conv);
								if (window.innerWidth < 768) setShowChat(true);
							}}
						>
							<Avatar src={conv.profilePicURL} size="sm" />
							<Box>
								<Text fontWeight="bold" fontSize="sm" color="text">@{conv.username}</Text>
								<Text fontSize="xs" color="text" noOfLines={1}>{conv.fullName}</Text>
							</Box>
						</Flex>
					))}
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
			>
				<Box>
					{selectedChat && (
						<Flex align="center" gap={3} mb={4}>
							{/* Botón volver en mobile, en la misma línea que el nombre */}
							{showChat && (
								<IconButton
									aria-label="Volver"
									icon={<ArrowBackIcon />}
									display={{ base: "flex", md: "none" }}
									size="sm"
									mr={2}
									onClick={() => setShowChat(false)}
								/>
							)}
							<Avatar src={selectedChat.profilePicURL} size="md" />
							<Text fontWeight="bold" fontSize="lg" color="text">@{selectedChat.username}</Text>
							{/* Botón eliminar chat */}
							<IconButton
								aria-label="Eliminar chat"
								icon={<MdDelete />}
								colorScheme="red"
								variant="ghost"
								size="sm"
								onClick={handleDeleteChat}
								ml={2}
							/>
						</Flex>
					)}
					<Box minH="300px" maxH="70vh" mb={4} overflowY="auto" display="flex" flexDirection="column">
						{loadingMessages ? (
							<Spinner size="lg" color="primary" thickness="4px" alignSelf="center" />
						) : messages.length === 0 ? (
							<Text color="text">No hay mensajes aún.</Text>
						) : (
							messages.map(msg => (
								<Box
									key={msg.id}
									display="flex"
									justifyContent={msg.senderId === authUser.uid ? "flex-end" : "flex-start"}
									mb={2}
								>
									<Box
										bg={msg.senderId === authUser.uid ? "primary" : "bg"}
										color={msg.senderId === authUser.uid ? "#fff" : "text"}
										px={3}
										py={2}
										borderRadius={8}
										maxW="60%"
										wordBreak="break-word"
									>
										{msg.imageUrl ? (
											<img src={msg.imageUrl} alt="imagen" style={{ maxWidth: "200px", borderRadius: 8 }} />
										) : (
											<Text fontSize="sm">{msg.text}</Text>
										)}
									</Box>
								</Box>
							))
						)}
						<div ref={messagesEndRef} />
					</Box>
				</Box>
				<Flex gap={2} alignItems="center">
					<IconButton
						aria-label="Adjuntar imagen"
						icon={<MdImage />}
						variant="ghost"
						colorScheme={imageFile ? "blue" : "gray"}
						onClick={() => fileInputRef.current.click()}
					/>
					<input
						type="file"
						accept="image/*"
						style={{ display: "none" }}
						ref={fileInputRef}
						onChange={handleImageChange}
					/>
					{imagePreview && (
						<Box position="relative" maxW="80px" maxH="80px">
							<img src={imagePreview} alt="preview" style={{ maxWidth: "80px", maxHeight: "80px", borderRadius: 8 }} />
							<IconButton
								aria-label="Quitar imagen"
								size="xs"
								icon={<MdDelete />}
								position="absolute"
								top={0}
								right={0}
								zIndex={2}
								colorScheme="red"
								onClick={() => { setImageFile(null); setImagePreview(null); }}
							/>
							{uploadProgress > 0 && uploadProgress < 100 && (
								<Box mt={1} fontSize="xs" color="text">Subiendo... {Math.round(uploadProgress)}%</Box>
							)}
						</Box>
					)}
					<Input
						placeholder="Escribe un mensaje..."
						value={message}
						onChange={e => setMessage(e.target.value)}
						bg="bg"
						color="text"
						borderColor="border"
						onKeyDown={e => { if (e.key === "Enter") handleSendMessage(); }}
						maxLength={200}
						disabled={!!imageFile}
					/>
					<IconButton
						aria-label="Enviar"
						icon={<ArrowForwardIcon />}
						colorScheme="blue"
						onClick={handleSendMessage}
						disabled={!!imageFile && !imagePreview}
					/>
					<Text fontSize="xs" color={message.length > 200 * 0.8 ? "red.400" : "gray.400"} minW={"60px"} textAlign="right">
						{message.length}/200
					</Text>
				</Flex>
			</Flex>
		</Flex>
	);
};

export default ChatsPage;
