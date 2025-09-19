import React from 'react';

function Features() {
  const features = [
    {
      id: 'vehicle-tracking',
      title: 'Vehicle Tracking and Counting',
      description: 'Implemented using a custom-trained YOLOv11 model to detect, track, and count vehicles in real-time within the university campus.',
      icon: 'fa-car-side',
      status: 'active',
      color: 'bg-green-500'
    },
    {
      id: 'plate-recognition',
      title: 'Number Plate Recognition',
      description: 'We plan to integrate number plate detection to identify university buses. This feature will enable mapping license plates to specific bus names.',
      icon: 'fa-id-card',
      status: 'planned',
      color: 'bg-blue-500'
    },
    {
      id: 'transport-automation',
      title: 'Transport System Automation',
      description: 'Once number plate recognition is integrated, the system will automatically log the bus name along with the timestamp in a central database—paving the way for a partially automated transport management system at Islamic University.',
      icon: 'fa-bus',
      status: 'planned',
      color: 'bg-purple-500'
    }
  ];

  return (
    <>
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--text)] mb-6 text-center lg:text-left">
        VehicleSync Features
      </h1>
      
      <p className="text-[var(--text-muted)] mb-8 max-w-3xl">
        Our vehicle detection system uses advanced AI technology to monitor and analyze traffic patterns.
        Here are the key features of our platform:
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map(feature => (
          <div 
            key={feature.id}
            className="bg-[var(--card-bg)] rounded-xl p-6 shadow-custom hover:shadow-lg transition-all duration-300 hover:translate-y-[-5px]"
          >
            <div className="flex items-center mb-4">
              <div className={`w-10 h-10 rounded-full ${feature.color} flex items-center justify-center text-white mr-3`}>
                <i className={`fas ${feature.icon}`}></i>
              </div>
              <h2 className="text-xl font-semibold text-[var(--text)]">{feature.title}</h2>
            </div>
            
            <p className="text-[var(--text-muted)] mb-4">
              {feature.description}
            </p>
            
            <div className="mt-auto">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                feature.status === 'active' 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                  : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
              }`}>
                <span className={`w-2 h-2 rounded-full mr-1.5 ${
                  feature.status === 'active' ? 'bg-green-500' : 'bg-blue-500'
                }`}></span>
                {feature.status === 'active' ? 'Active' : 'Planned'}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-12 bg-[var(--card-bg)] rounded-xl p-6 shadow-custom">
        <h2 className="text-2xl font-semibold text-[var(--text)] mb-4">Development Roadmap</h2>
        <div className="relative border-l-2 border-[var(--primary)] pl-6 ml-4 space-y-8">
          <div className="relative">
            <div className="absolute -left-8 top-2 w-4 h-4 rounded-full bg-[var(--primary)]"></div>
            <div className="font-medium text-lg text-[var(--text)]">Q2 2025</div>
            <div className="text-[var(--text-muted)]">
              Launch of vehicle detection and counting system
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute -left-8 top-2 w-4 h-4 rounded-full bg-[var(--text-muted)]"></div>
            <div className="font-medium text-lg text-[var(--text)]">Q3 2025</div>
            <div className="text-[var(--text-muted)]">
              Integration of number plate recognition technology
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute -left-8 top-2 w-4 h-4 rounded-full bg-[var(--text-muted)]"></div>
            <div className="font-medium text-lg text-[var(--text)]">Q4 2025</div>
            <div className="text-[var(--text-muted)]">
              Implementation of transport system automation and database integration
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Features;
