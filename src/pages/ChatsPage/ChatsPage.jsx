import { Box, Heading, Flex, VStack, Avatar, Text, Input, IconButton, useColorModeValue, Spinner } from "@chakra-ui/react";
import { useState, useEffect, useRef } from "react";
import { ArrowForwardIcon, ArrowBackIcon } from "@chakra-ui/icons";
import { firestore, auth } from "../../firebase/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import {
	collection,
	addDoc,
	query,
	orderBy,
	onSnapshot,
	serverTimestamp,
	where,
	getDocs,
	doc,
	getDoc
} from "firebase/firestore";

const ChatsPage = () => {
	const [authUser] = useAuthState(auth);
	const [selectedChat, setSelectedChat] = useState(null);
	const [message, setMessage] = useState("");
	const [messages, setMessages] = useState([]);
	const [followedUsers, setFollowedUsers] = useState([]);
	const [loadingMessages, setLoadingMessages] = useState(false);
	const [showChat, setShowChat] = useState(false); // solo para mobile
	const messagesEndRef = useRef(null);

	const sidebarBg = useColorModeValue("gray.900", "black");
	const sidebarBorder = useColorModeValue("whiteAlpha.300", "whiteAlpha.300");
	const chatBg = useColorModeValue("gray.900", "black");
	const selectedBg = useColorModeValue("blue.900", "blue.900");
	const inputBg = useColorModeValue("gray.700", "gray.700");
	const textColor = useColorModeValue("whiteAlpha.900", "whiteAlpha.900");
	const secondaryText = useColorModeValue("gray.400", "gray.400");
	// Obtener usuarios seguidos
	useEffect(() => {
		const fetchFollowedUsers = async () => {
			if (!authUser) return;
			const userDoc = await getDoc(doc(firestore, "users", authUser.uid));
			const userData = userDoc.data();
			const following = userData?.following || [];
			if (following.length === 0) return setFollowedUsers([]);
			const usersRef = collection(firestore, "users");
			const q = query(usersRef, where("uid", "in", following));
			const snapshot = await getDocs(q);
			const users = snapshot.docs.map(doc => doc.data());
			setFollowedUsers(users);
			if (users.length > 0 && !selectedChat) setSelectedChat(users[0]);
		};
		fetchFollowedUsers();
	}, [authUser]);

	// Escuchar mensajes en tiempo real
	useEffect(() => {
		if (!authUser || !selectedChat) return;
		setLoadingMessages(true);
		const chatId = getChatId(authUser.uid, selectedChat.uid);
		const q = query(
			collection(firestore, "messages"),
			where("chatId", "==", chatId),
			orderBy("createdAt", "asc")
		);
		const unsubscribe = onSnapshot(q, (snapshot) => {
			setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
			setLoadingMessages(false);
		});
		return () => {
			setMessages([]);
			setLoadingMessages(false);
			unsubscribe();
		};
	}, [authUser, selectedChat]);

	// Scroll automático al último mensaje
	useEffect(() => {
		if (messagesEndRef.current) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
	}, [messages]);

	function getChatId(uid1, uid2) {
		return [uid1, uid2].sort().join("_");
	}

	const handleSendMessage = async () => {
		if (!message.trim() || !authUser || !selectedChat) return;
		const chatId = getChatId(authUser.uid, selectedChat.uid);
		await addDoc(collection(firestore, "messages"), {
			chatId,
			senderId: authUser.uid,
			receiverId: selectedChat.uid,
			text: message,
			createdAt: serverTimestamp(),
		});
		setMessage("");
	};

	return (
		<Flex h="80vh" p={4} gap={4}>
			{/* Lista de conversaciones */}
			<Box
				w={{ base: showChat ? "0" : "100%", md: "300px" }}
				minW={{ base: showChat ? "0" : "100%", md: "300px" }}
				maxW={{ base: showChat ? "0" : "100%", md: "300px" }}
				display={{ base: showChat ? "none" : "block", md: "block" }}
				bg={sidebarBg}
				borderRight={{ base: "none", md: `1px solid ${sidebarBorder}` }}
				pr={2}
				pl={2}
				borderRadius={8}
				transition="all 0.3s"
			>
				<Heading size="sm" mb={4} ml={6} mt={4} color={textColor}>Chats</Heading>
				<VStack align="stretch" spacing={2}>
					{followedUsers.length === 0 ? (
						<Text color={secondaryText}>No sigues a ningún usuario.</Text>
					) : followedUsers.map((conv) => (
						<Flex
							key={conv.uid}
							align="center"
							gap={3}
							p={2}
							borderRadius={8}
							bg={selectedChat?.uid === conv.uid ? selectedBg : "transparent"}
							cursor="pointer"
							_hover={{ bg: "whiteAlpha.200" }}
							onClick={() => {
								setSelectedChat(conv);
								if (window.innerWidth < 768) setShowChat(true);
							}}
						>
							<Avatar src={conv.profilePicURL} size="sm" />
							<Box>
								<Text fontWeight="bold" fontSize="sm" color={textColor}>@{conv.username}</Text>
								<Text fontSize="xs" color={secondaryText} noOfLines={1}>{conv.fullName}</Text>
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
				bg={chatBg}
				borderRadius={8}
				p={4}
				border={`1px solid ${sidebarBorder}`}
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
							<Text fontWeight="bold" fontSize="lg" color={textColor}>@{selectedChat.username}</Text>
						</Flex>
					)}
					<Box minH="300px" maxH="400px" mb={4} overflowY="auto" display="flex" flexDirection="column">
						{loadingMessages ? (
							<Spinner size="lg" color="blue.400" thickness="4px" alignSelf="center" />
						) : messages.length === 0 ? (
							<Text color={secondaryText}>No hay mensajes aún.</Text>
						) : (
							messages.map(msg => (
								<Box
									key={msg.id}
									display="flex"
									justifyContent={msg.senderId === authUser.uid ? "flex-end" : "flex-start"}
									mb={2}
								>
									<Box
										bg={msg.senderId === authUser.uid ? "blue.700" : "gray.700"}
										color={textColor}
										px={3}
										py={2}
										borderRadius={8}
										maxW="60%"
										wordBreak="break-word"
									>
										<Text fontSize="sm">{msg.text}</Text>
									</Box>
								</Box>
							))
						)}
						<div ref={messagesEndRef} />
					</Box>
				</Box>
				<Flex gap={2}>
					<Input
						placeholder="Escribe un mensaje..."
						value={message}
						onChange={e => setMessage(e.target.value)}
						bg={inputBg}
						color={textColor}
						borderColor={sidebarBorder}
						onKeyDown={e => { if (e.key === "Enter") handleSendMessage(); }}
					/>
					<IconButton
						aria-label="Enviar"
						icon={<ArrowForwardIcon />}
						colorScheme="blue"
						onClick={handleSendMessage}
					/>
				</Flex>
			</Flex>
		</Flex>
	);
};

export default ChatsPage;
