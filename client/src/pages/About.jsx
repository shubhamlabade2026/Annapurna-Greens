/**
 * About Page
 * Company mission, organic promise, and values
 */

import { FiHeart, FiTarget, FiEye, FiAward } from 'react-icons/fi';

const About = () => {
    const values = [
        {
            icon: FiHeart,
            title: 'Passion for Organic',
            description: 'We believe in the power of organic farming to nourish both people and the planet.'
        },
        {
            icon: FiTarget,
            title: 'Quality First',
            description: 'Every product is hand-selected to ensure only the freshest produce reaches you.'
        },
        {
            icon: FiEye,
            title: 'Transparency',
            description: 'From farm to doorstep, we maintain complete transparency in our processes.'
        },
        {
            icon: FiAward,
            title: 'Fair Trade',
            description: 'We ensure our partner farmers receive fair compensation for their hard work.'
        }
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-br from-primary-700 to-primary-900 text-white overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSI0Ii8+PC9nPjwvZz48L3N2Zz4=')]"></div>
                </div>

                <div className="container-custom relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">
                            About Annapurna Greens
                        </h1>
                        <p className="text-xl text-primary-100">
                            Connecting organic farmers with health-conscious consumers,
                            one fresh harvest at a time.
                        </p>
                    </div>
                </div>
            </section>

            {/* Story Section */}
            <section className="py-20 bg-white">
                <div className="container-custom">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-6">
                                Our Story
                            </h2>
                            <div className="space-y-4 text-gray-600">
                                <p>
                                    Annapurna Greens was born from a simple vision: to bridge the gap between
                                    hardworking organic farmers and consumers who care about what they eat.
                                </p>
                                <p>
                                    Our journey began in the lush green valleys of Maharashtra, where our founder
                                    witnessed firsthand the challenges organic farmers face in reaching the right
                                    markets. At the same time, city dwellers struggled to find genuinely fresh,
                                    chemical-free produce.
                                </p>
                                <p>
                                    Today, we work with over 50 partner farmers across multiple states, ensuring
                                    that their organic harvests reach your kitchen within 24 hours of picking.
                                    Every tomato, every mango, every bunch of spinach carries the dedication of
                                    farmers who believe in sustainable agriculture.
                                </p>
                            </div>
                        </div>

                        <div className="relative">
                            <img
                                src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&h=500&fit=crop"
                                alt="Organic farm"
                                className="rounded-2xl shadow-xl"
                            />
                            <div className="absolute -bottom-6 -left-6 bg-primary-600 text-white p-6 rounded-2xl shadow-xl">
                                <div className="text-4xl font-bold">5+</div>
                                <div className="text-primary-100">Years of Trust</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission & Vision */}
            <section className="py-20 gradient-bg">
                <div className="container-custom">
                    <div className="grid md:grid-cols-2 gap-12">
                        <div className="bg-white p-8 rounded-2xl shadow-lg">
                            <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-6">
                                <FiTarget className="w-8 h-8 text-primary-600" />
                            </div>
                            <h3 className="text-2xl font-display font-bold text-gray-900 mb-4">Our Mission</h3>
                            <p className="text-gray-600">
                                To make fresh, organic produce accessible to everyone while empowering
                                farmers with fair prices and sustainable practices. We aim to create a
                                healthier world, one meal at a time.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-lg">
                            <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-6">
                                <FiEye className="w-8 h-8 text-primary-600" />
                            </div>
                            <h3 className="text-2xl font-display font-bold text-gray-900 mb-4">Our Vision</h3>
                            <p className="text-gray-600">
                                To become India's most trusted organic produce platform, where every
                                farmer thrives and every family enjoys the pure taste of nature. We
                                envision a future where organic is the norm, not the exception.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Organic Promise */}
            <section className="py-20 bg-primary-800 text-white">
                <div className="container-custom text-center">
                    <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
                        Our Organic Promise
                    </h2>
                    <div className="max-w-3xl mx-auto">
                        <p className="text-xl text-primary-100 mb-8">
                            We promise that every product bearing the Annapurna Greens name is:
                        </p>
                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                                <div className="text-4xl mb-3">🌱</div>
                                <h4 className="text-lg font-semibold mb-2">100% Organic</h4>
                                <p className="text-sm text-primary-200">Grown without synthetic pesticides or fertilizers</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                                <div className="text-4xl mb-3">🚜</div>
                                <h4 className="text-lg font-semibold mb-2">Farm Fresh</h4>
                                <p className="text-sm text-primary-200">Harvested and delivered within 24 hours</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                                <div className="text-4xl mb-3">✅</div>
                                <h4 className="text-lg font-semibold mb-2">Quality Checked</h4>
                                <p className="text-sm text-primary-200">Every item inspected before dispatch</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 bg-white">
                <div className="container-custom">
                    <div className="text-center mb-12">
                        <h2 className="section-title">Our Values</h2>
                        <p className="section-subtitle">
                            The principles that guide everything we do
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {values.map((value, index) => (
                            <div key={index} className="text-center p-6">
                                <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
                                    <value.icon className="w-8 h-8 text-primary-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h3>
                                <p className="text-sm text-gray-600">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;
