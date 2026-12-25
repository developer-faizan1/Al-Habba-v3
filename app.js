function getGeoLocation() {
  const div = document.createElement("div");
  const header = document.createElement("header");
  const nav = document.createElement("nav");
  const p = document.createElement("p");
  const span = document.createElement("span");
  const a = document.createElement("a");

  a.innerHTML = "go to google";
  header.innerHTML = `Home About Project Gallery`;

  const getQoad = Math.floor(Math.random() * 10) + 1;

  console.log(`${header}`)

  return `
    function navbar(){
        <div class="container wrapper">
            <header class="menu-wrapper"> 
                <ul class="nav-wrapper nav-menu"> 
                    <li class="nav-items" id="nav-menu-1"> 
                        <a href="#" traget="_blank" class="nav-items">Home</a>
                    </li>
                    <li class="nav-items" id="nav-menu-2"> 
                        <a href="#" traget="_blank" class="nav-items">About us</a>
                    </li>
                    <li class="nav-items" id="nav-menu-3"> 
                        <a href="#" traget="_blank" class="nav-items">Projects</a>
                    </li>
                    <li class="nav-items" id="nav-menu-3"> 
                        <a href="#" traget="_blank" class="nav-items">Gallery</a>
                    </li>
                </ul>
            </header>
        </div>
    }
  `;
}

const getRes = getGeoLocation();
console.log(getRes);
