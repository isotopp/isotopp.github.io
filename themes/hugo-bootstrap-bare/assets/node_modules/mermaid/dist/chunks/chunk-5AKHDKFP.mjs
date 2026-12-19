function i(t){let r=0,n=0;for(let e of t)r+=e,e>n&&(n=e);if(Number.isFinite(r))return{unit:1,sum:r};let u=0;for(let e of t)u+=e/n;return{unit:n,sum:u}}export{i as a};
