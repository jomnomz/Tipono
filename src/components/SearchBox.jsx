import {
    Command, 
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
}from "@/components/ui/command"
import {useState} from "react"

function SearchBox({
    items = [],
    optionsHidden = true,
    onQueryChange,
    onSelect,
    getKey = (item) => item,
    getLabel = (item) => item,
    getSearchText = (item) => getLabel(item),
    placeholder = "Search...",
    emptyText = "No Result Found"
}){

    const [query, setQuery] = useState("");
    const handleChange = (value) => {
        setQuery(value);
        onQueryChange?.(value);
    }

    return(
        <Command             
            filter={(value, search) =>
                value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
            } 
            className="w-md">
            <CommandInput 
                placeholder={placeholder} 
                value={query}
                onValueChange={handleChange}
            />
            {query && optionsHidden && (          
            <CommandList>
                <CommandEmpty>{emptyText}</CommandEmpty>
                <CommandGroup>
                    {items.map((item) => (
                        <CommandItem key={getKey(item)} value={getSearchText(item)} onSelect={() => onSelect?.(item)}>
                            {getLabel(item)}
                        </CommandItem>
                    ))}
                </CommandGroup>
            </CommandList>)}
        </Command> 
    )
}

export default SearchBox