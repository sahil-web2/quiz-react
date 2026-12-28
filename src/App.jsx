import rightCornerDecoration from "/assets/blobs 1.svg"
import leftCornerDecoration from "/assets/blobs.svg"
import Main from "./MainComponent"

export default function App(){
  return( <>
          <div className="page">
            <img className="right-corner" src={rightCornerDecoration} />
            <img className="left-corner" src={leftCornerDecoration} />
            <Main />
          </div>
          
          </>
        )
}