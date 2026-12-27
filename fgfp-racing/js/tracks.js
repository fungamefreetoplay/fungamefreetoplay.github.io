// Circuit de Lyon : [longueur, virage, décor]
const SEG = 200;
const Lyon = (() => {
  const road = [];
  [[60,0,'quai'],[50,2,'quai'],[40,0,'ville'],[35,-4,'ville'],[30,3,'vieux'],[30,-5,'vieux'],[40,0,'vieux'],[60,-2,'parc'],[45,5,'parc'],[50,0,'quai'],[40,-3,'ville'],[60,0,'ville']]
  .forEach(([n,c,zone]) => { for(let i=0;i<n;i++) road.push({curve:c*.3*Math.sin(Math.PI*(i+.5)/n), zone}); });
  return road;
})();
