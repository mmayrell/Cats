export default function BreedCard({ breed }) {
  return (
    <article className="breed-card">
      <h2>
        {breed.name}
        {breed.hypoallergenic && <span className="badge hypoallergenic">Hypoallergenic</span>}
      </h2>
      <p className="origin">Origin: {breed.origin}</p>
      <p className="temperament">{breed.temperament}</p>
      <ul className="specs">
        <li>
          <span className="label">Fur</span>
          {breed.coatLength}
        </li>
        <li>
          <span className="label">Weight</span>
          {breed.weightRange}
        </li>
        <li>
          <span className="label">Max Age</span>
          {breed.lifeExpectancy}
        </li>
        <li>
          <span className="label">Energy</span>
          {breed.energyLevel}
        </li>
        <li>
          <span className="label">Grooming</span>
          {breed.groomingEffort}
        </li>
        <li>
          <span className="label">Hypoallergenic</span>
          {breed.hypoallergenic ? 'Yes' : 'No'}
        </li>
      </ul>
      <p className="fun-fact">
        <strong>Fun fact:</strong> {breed.funFact}
      </p>
    </article>
  );
}
