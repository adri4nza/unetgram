import { Box, Flex, Tooltip, useColorMode } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { HiOutlineChatBubbleLeftRight, HiChatBubbleLeftRight } from "react-icons/hi2";

const Chats = ({ active }) => {
	const { colorMode } = useColorMode();
	const iconColor = colorMode === "light" ? "#000" : "#fff";
	return (
		<Link to="/chats" style={{ width: "100%" }}>
			<Tooltip
				hasArrow
				label={"Chats"}
				placement='right'
				ml={1}
				openDelay={500}
				display={{ base: "block", md: "none" }}
			>
				<Flex
					alignItems={"center"}
					gap={4}
					_hover={{ bg: "whiteAlpha.400" }}
					borderRadius={6}
					p={2}
					w={{ base: 10, md: "full" }}
					justifyContent={{ base: "center", md: "flex-start" }}
				>
					{active ? (
						<HiChatBubbleLeftRight size={25} color={iconColor} />
					) : (
						<HiOutlineChatBubbleLeftRight size={25} color={iconColor} />
					)}
					<Box display={{ base: "none", md: "block" }}>Chats</Box>
				</Flex>
			</Tooltip>
		</Link>
	);
};

export default Chats;
