export default function Contact() {
  return (
    <div className="max-w-md mx-auto mt-16 px-4">
      <h1 className="text-3xl font-bold text-center mb-6">Contact Us</h1>
      <form className="flex flex-col space-y-4">
        <input type="text" placeholder="Name" className="p-2 border rounded"/>
        <input type="email" placeholder="Email" className="p-2 border rounded"/>
        <textarea placeholder="Message" className="p-2 border rounded"/>
        <button className="bg-blue-700 text-white py-2 rounded hover:bg-blue-800 transition">Send Message</button>
      </form>
    </div>
  );
}
