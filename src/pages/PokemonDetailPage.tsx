import { useParams } from "react-router-dom";
import PokemonDetail from "../components/composite/PokemonDetail/PokemonDetail";

function PokemonDetailPage() {
  const { id } = useParams();
  return <PokemonDetail pokemonId={Number(id)} />;
}
export default PokemonDetailPage