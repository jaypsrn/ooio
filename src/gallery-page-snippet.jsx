// Copy this section into the page where you want the gallery.
import { useState } from 'react';
import Project from './components/project';
import Modal from './components/modal';

const projects = [
  { title: 'C2 Montreal', src: 'c2montreal.png', color: '#000000' },
  { title: 'Office Studio', src: 'officestudio.png', color: '#808080' },
  { title: 'Locomotive', src: 'locomotive.png', color: '#D4D4D4' },
  { title: 'Silencio', src: 'silencio.png', color: '#808080' },
];

export function GallerySection() {
  const [modal, setModal] = useState({ active: false, index: 0 });

  return (
    <main className="main">
      <div className="body">
        {projects.map((project, index) => (
          <Project key={project.title} index={index} title={project.title} setModal={setModal} />
        ))}
      </div>
      <Modal modal={modal} projects={projects} />
    </main>
  );
}
