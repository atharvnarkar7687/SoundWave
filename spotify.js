console.log("Lets work on audio and video");
let currentSong = new Audio();
let songs;

function convertSecondsToTimeFormat(seconds) {
  // Calculate minutes and seconds
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  // Format minutes and seconds with leading zeros
  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  // Return the formatted time
  return `${formattedMinutes}:${formattedSeconds}`;
}
async function getSongs() {
  let a = await fetch(
    "http://127.0.0.1:3000/Excercise_AudioandVideo/Spotify_Clone/Song/"
  );
  let response = await a.text();
  console.log(response);
  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  console.log(as);
  let Song = [];
  for (let i = 0; i < as.length; i++) {
    const element = as[i];
    if (element.href.endsWith(".mp3")) {
      Song.push(element.href);
    } 
  }
  return Song;
}
// const playMusic = (track, pause =false)=>{
//  currentSong.src  = "/Excercise_AudioandVideo/Spotify_Clone/Song/"+ track
//  if(!pause){
//    currentSong.play()
//    play.src = "image/pause.svg"
//  }
//   document.querySelector(".songInfo").innerHTML= decodeURI(track)
//   document.querySelector(".songTime").innerHTML="00:00 / 00:00"
// }
const playMusic = (track, pause = false) => {
  currentSong.src = "/Excercise_AudioandVideo/Spotify_Clone/Song/" + track;
  currentSong.absoluteUrl = currentSong.src; // Store the absolute URL
  if (!pause) {
    currentSong.play();
    play.src = "image/pause.svg";
  }
  document.querySelector(".songInfo").innerHTML = decodeURI(track);
  document.querySelector(".songTime").innerHTML = "00:00 / 00:00";
};
async function main() {

  
    // get the list of all the song links
   songs = await getSongs();
  playMusic(songs[0],true);
  // console.log(songs);

  // show all the songs on playlist
  let songUl =document.querySelector(".songList").getElementsByTagName("ul")[0]
  for (const song of songs) {
    songUl.innerHTML = songUl.innerHTML + `<li>

 <img src="music.svg" alt=""  class="invert">
                <div class="info">
                  <div>${song.replaceAll("http://127.0.0.1:3000/Excercise_AudioandVideo/Spotify_Clone/Song/" , " ")}</div>
                  <div>Sumit</div>
                </div>
                
                <div class="playnow">
                  <span>Play Now </span>
                  <img src="image/play.svg" alt="" class ="invert">
                </div>

    
  </li>`;
  }
  // attach an event listener to each song
  Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach((e)=>{
    e.addEventListener("click" , element =>{
      console.log(e.querySelector(".info").firstElementChild.innerHTML.trim())
      playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());

    })
  })
// attach an event listener to play button
play.addEventListener("click" , ()=>{
  if(currentSong.paused){
    currentSong.play()
    play.src= "image/pause.svg"

  
  }
    else{
      currentSong.pause()
      play.src= "image/play.svg"
    }
})

// listen for timeUpdateEvent
currentSong.addEventListener("timeupdate" , ()=>{
  console.log(currentSong.currentTime , currentSong.duration);
  document.querySelector(".songTime").innerHTML =`${convertSecondsToTimeFormat(currentSong.currentTime)} / ${convertSecondsToTimeFormat(currentSong.duration)}`
  document.querySelector(".circle").style.left = `${(currentSong.currentTime / currentSong.duration) * 100}%`
})
// add an event listener to seekbar 
document.querySelector(".seekbar").addEventListener("click" , (e)=>{
  let percent = (e.offsetX/e.target.getBoundingClientRect().width)*100
 document.querySelector(".circle").style.left = percent+"%";
 currentSong.currentTime =(( currentSong.duration)*percent)/100
})
// Add an event listener for hamburger
document.querySelector(".hamburger").addEventListener("click" , ()=>{
  document.querySelector(".left").style.left = "0"
})
// Add an event listener for close
document.querySelector(".close").addEventListener("click" , ()=>{
  document.querySelector(".left").style.left = "-120%"
})
// add an event listener to next and previous button
// prev.addEventListener("click" , ()=>{
//   console.log("prev Clicked")
//   let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
//  if((index-1)>=0){
// playMusic(songs[index-1])
//  }
// })
// next.addEventListener("click" , ()=>{
//  console.log("next Clicked")
//  let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
//  if((index+1)<songs.length){
// playMusic(songs[index+1])
//  }
// })
prev.addEventListener("click", () => {
  console.log("prev Clicked");
  let index = songs.indexOf(currentSong.absoluteUrl);
  if ((index - 1) >= 0) {
    playMusic(songs[index - 1].split("/").slice(-1)[0]);
  }
});

next.addEventListener("click", () => {
  console.log("next Clicked");
  let index = songs.indexOf(currentSong.absoluteUrl);
  if ((index + 1) < songs.length) {
    playMusic(songs[index + 1].split("/").slice(-1)[0]);
  }
});
// add an event on volume 
document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change" , (e)=>{
  currentSong.volume= parseInt(e.target.value)/100
})
}
main();
