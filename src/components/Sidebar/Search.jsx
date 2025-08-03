import {
	Box,
	Link,
	Tooltip,
	useColorMode
} from "@chakra-ui/react";
import { HiOutlineMagnifyingGlass, HiMagnifyingGlass } from "react-icons/hi2";
import { Link as RouterLink } from "react-router-dom";

const Search = ({ active }) => {
	const { colorMode } = useColorMode();
	const iconColor = colorMode === "light" ? "#000" : "#fff";

	return (
		<Tooltip
			hasArrow
			label={"Search"}
			placement='right'
			ml={1}
			openDelay={500}
			display={{ base: "block", md: "none" }}
		>
			<Link
				display={"flex"}
				to={"/search"}
				as={RouterLink}
				alignItems={"center"}
				gap={4}
				_hover={{ bg: "whiteAlpha.400" }}
				borderRadius={6}
				p={2}
				w={{ base: 10, md: "full" }}
				justifyContent={{ base: "center", md: "flex-start" }}
				bg={active ? "whiteAlpha.300" : "transparent"}
			>
				{active ? (
					<HiMagnifyingGlass size={25} color={iconColor} />
				) : (
					<HiOutlineMagnifyingGlass size={25} color={iconColor} />
				)}
				<Box display={{ base: "none", md: "block" }}>Buscar</Box>
			</Link>
		</Tooltip>
	);
};

export default Search;