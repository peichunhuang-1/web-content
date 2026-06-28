export function onLoadingTrigger(setLoading: React.Dispatch<React.SetStateAction<boolean>>) {
  return (e: MessageEvent)=>{
    if (e.data?.type === 'loading:trigger') {
        setLoading(e.data?.isLoading);
    }
  };
}