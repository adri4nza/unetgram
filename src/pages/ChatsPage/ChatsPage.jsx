import { Box, Heading, Flex, VStack, Avatar, Text, Input, IconButton, useColorModeValue } from "@chakra-ui/react";
import { useState } from "react";
import { ArrowForwardIcon } from "@chakra-ui/icons";

// Mock de conversaciones
const mockConversations = [
	{
		id: 1,
		username: "usuario1",
		profilePicURL: "https://randomuser.me/api/portraits/men/1.jpg",
		lastMessage: "¡Hola! ¿Cómo estás?",
	},
	{
		id: 2,
		username: "usuario2",
		profilePicURL: "https://randomuser.me/api/portraits/women/2.jpg",
		lastMessage: "¿Viste mi última foto?",
	},
];

const ChatsPage = () => {
	const [selectedChat, setSelectedChat] = useState(mockConversations[0]);
	const [message, setMessage] = useState("");

	const sidebarBg = useColorModeValue("gray.900", "gray.900");
	const sidebarBorder = useColorModeValue("gray.700", "gray.700");
	const chatBg = useColorModeValue("gray.800", "gray.800");
	const selectedBg = useColorModeValue("blue.900", "blue.900");
	const inputBg = useColorModeValue("gray.700", "gray.700");
	const textColor = useColorModeValue("whiteAlpha.900", "whiteAlpha.900");
	const secondaryText = useColorModeValue("gray.400", "gray.400");

	return (
		<Flex h="80vh" p={4} gap={4}>
			{/* Lista de conversaciones */}
			<Box w={{ base: "100px", md: "300px" }} bg={sidebarBg} borderRight={`1px solid ${sidebarBorder}`} pr={2} borderRadius={8}>
				<Heading size="sm" mb={4} color={textColor}>Chats</Heading>
				<VStack align="stretch" spacing={2}>
					{mockConversations.map((conv) => (
						<Flex
							key={conv.id}
							align="center"
							gap={3}
							p={2}
							borderRadius={8}
							bg={selectedChat.id === conv.id ? selectedBg : "transparent"}
							cursor="pointer"
							onClick={() => setSelectedChat(conv)}
						>
							<Avatar src={conv.profilePicURL} size="sm" />
							<Box>
								<Text fontWeight="bold" fontSize="sm" color={textColor}>{conv.username}</Text>
								<Text fontSize="xs" color={secondaryText} noOfLines={1}>{conv.lastMessage}</Text>
							</Box>
						</Flex>
					))}
				</VStack>
			</Box>

			{/* Área de chat */}
			<Flex flex={1} direction="column" justify="space-between" bg={chatBg} borderRadius={8} p={4}>
				<Box>
					<Flex align="center" gap={3} mb={4}>
						<Avatar src={selectedChat.profilePicURL} size="md" />
						<Text fontWeight="bold" fontSize="lg" color={textColor}>{selectedChat.username}</Text>
					</Flex>
					<Box minH="300px" mb={4}>
						<Text color={secondaryText}>Aquí aparecerán los mensajes del chat.</Text>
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
					/>
					<IconButton
						aria-label="Enviar"
						icon={<ArrowForwardIcon />}
						colorScheme="blue"
						onClick={() => setMessage("")}
					/>
				</Flex>
			</Flex>
		</Flex>
	);
};

export default ChatsPage;
