/** Four crossed boxes that stand for a round body of radius R. */
export const round=(r,y0,y1)=>[0,45,90,135].map(a=>[0,(y0+y1)/2,0,2*r,y1-y0,2*r*.4142,a]);
