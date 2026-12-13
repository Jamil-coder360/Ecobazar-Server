function genareteRandom(lenth:number){
    let chars="0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result="";
    for(let i=0;i<lenth;i++){
        result+=chars[Math.floor(Math.random()*chars.length)];
    }
    return result;
}
export default genareteRandom;