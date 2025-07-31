import { Box, Flex, Tooltip } from "@chakra-ui/react";
import { ChatIcon } from "@chakra-ui/icons";
import { Link } from "react-router-dom";

const Chats = () => {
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
					<ChatIcon boxSize={5} />
					<Box display={{ base: "none", md: "block" }}>Chats</Box>
				</Flex>
			</Tooltip>
		</Link>
	);
};

export default Chats;
