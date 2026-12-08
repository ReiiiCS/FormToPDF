# Form to PDF System

A desktop application system that generates professional PDF documents from interactive forms. This system includes two main components: a **Billing/Job Order Form** and a **Service Request Form**.

## Features

### 📋 Billing/Job Order Form
- Client information management (name, address, contact)
- Job order numbering and date tracking
- Client type classification (Student, MSME, Others)
- Dynamic item entry with automatic total calculation
- Support for multiple line items (up to 4)
- Automatic overall total computation
- Professional PDF generation with template overlay

### 📝 Service Request Form
- Comprehensive client profile collection
- Data Privacy Act consent tracking
- Multiple service type selection (Training, Product Design, Equipment)
- Extensive equipment selection options:
  - 3D Printer & Scanner
  - Laser Cutting Machine
  - CNC Machines (Big & Small)
  - Vinyl Cutter
  - Embroidery Machines
  - And more...
- Consultation mode preferences (Virtual/Face-to-Face)
- Schedule management
- Work description documentation

## System Requirements

- **Operating System**: Windows, macOS, or Linux
- **Python**: Version 3.7 or higher
- **PDF Reader**: Any standard PDF viewer application

## Installation

### Prerequisites
First, ensure Python is installed on your system. You can download it from [python.org](https://www.python.org/downloads/).

### Step 1: Install Dependencies

Navigate to the project directory and install the required Python packages:

```bash
# For the Service Request Form
cd request
pip install -r requirements.txt
```

Required packages:
- `tkcalendar` - Calendar widget for date selection
- `reportlab` - PDF generation library
- `PyPDF2` - PDF manipulation and merging
- `pyinstaller` - (Optional) For creating standalone executables

### Step 2: Verify Template Files

Ensure the following template PDF files are present:

- **Billing Form**: `billing/template.pdf`
- **Service Request Form**: `request/request.pdf`

These templates are required for the PDF generation to work correctly.

## Usage

### Running the Billing/Job Order Form

1. Navigate to the billing directory:
   ```bash
   cd billing
   ```

2. Run the application:
   ```bash
   python billing.py
   ```

3. Fill out the form:
   - **Client Information Tab**: Enter client details, select client type
   - **Service Details Tab**: Add service description and item details
   - Click **"+ Add Row"** to add more items (up to 4)
   - Click **"Calculate Total"** to compute the overall total
   - Click **"Generate PDF"** to create the filled PDF

4. The generated PDF (`filled_job_order.pdf`) will be saved in the billing directory and automatically opened.

### Running the Service Request Form

1. Navigate to the request directory:
   ```bash
   cd request
   ```

2. Run the application:
   ```bash
   python servicereq.py
   ```

3. Fill out the form:
   - **Client Information Tab**: 
     - Enter personal information (name, address, contact)
     - Select gender and enter age
     - Choose work/position/designation
     - Specify company affiliation
   
   - **Service Details Tab**:
     - Select requested services
     - Check applicable equipment
     - Choose consultation mode
     - Specify schedules
     - Describe the work requested
     - Add signature information

4. Click **"Generate PDF"** to create the filled form.

5. The generated PDF (`filled_request_form.pdf`) will be saved in the request directory and automatically opened.

## Step-by-Step Procedure

### For Billing/Job Order Form

1. **Launch the Application**
   - Run `python billing.py` from the billing directory
   - The application window will appear with two tabs

2. **Enter Client Information**
   - Switch to the "Client Information" tab
   - Fill in:
     - Client Name
     - Address
     - Contact Number
     - Job Order Number
     - Date (use the calendar picker)
   - Select client type: Student, MSME, or Others (specify if Others)

3. **Add Service Details**
   - Switch to the "Service Details" tab
   - Enter the service description
   - Fill in item details:
     - Item name/description
     - Unit (e.g., pcs, hours, sets)
     - Rate (price per unit)
     - Total (total cost for this item)
   - Click "+ Add Row" to add more items if needed
   - Delete unwanted rows using the "X" button

4. **Calculate and Generate**
   - Click "Calculate Total" to compute the overall total
   - Review all information
   - Click "Generate PDF"
   - The PDF will be created and opened automatically

5. **Clear Form (Optional)**
   - Click "Clear Form" to reset all fields and start over

### For Service Request Form

1. **Launch the Application**
   - Run `python servicereq.py` from the request directory
   - The application window will appear with two tabs

2. **Complete Client Information**
   - On the "Client Information" tab:
     - Select the date requested (defaults to today)
     - Check the Data Privacy Act consent checkbox
     - Enter your name, address, and contact number
     - Select gender (Male/Female/Prefer not to say)
     - Enter your age
     - Choose your position/designation
     - If "Other", specify in the text field
     - Enter company or affiliation

3. **Specify Service Details**
   - Switch to the "Service Details" tab
   - Check the services you need:
     - Training/Tour/Orientation
     - Product/Design/Consultation
     - Equipment (if selected, choose specific equipment below)
   
4. **Select Equipment (if applicable)**
   - Check all equipment you need to use
   - For "Hand Tools" or "Other", specify details in the text field

5. **Add Additional Information**
   - Select consultation mode if applicable (Virtual/Face-to-Face)
   - Specify your preferred schedule
   - If using equipment, specify equipment utilization schedule
   - Describe the work you're requesting in the text area

6. **Add Signature Information**
   - Select the signature date
   - Enter the client name for signature

7. **Generate the PDF**
   - Click "Generate PDF" at the top right
   - The PDF will be created and opened automatically
   - A success message will appear at the bottom

## Output Files

### Generated PDFs
- **Billing Form**: `billing/filled_job_order.pdf`
- **Service Request Form**: `request/filled_request_form.pdf`

### Temporary Files
The system creates temporary overlay files during PDF generation, which are automatically cleaned up after the process completes.

## Troubleshooting

### PDF Doesn't Open Automatically
- The PDF is still generated successfully
- Manually navigate to the output directory and open the PDF file
- Check that you have a PDF reader installed on your system

### Template File Not Found Error
- Ensure `template.pdf` (for billing) or `request.pdf` (for service request) exists in the respective directory
- Verify the file is not corrupted

### Missing Dependencies
- Run `pip install -r requirements.txt` again
- Ensure you're using Python 3.7 or higher

### Application Won't Start
- Verify Python is installed: `python --version`
- Check that all required packages are installed
- Ensure you're in the correct directory when running the script

## Creating Standalone Executables (Optional)

To create a standalone executable that doesn't require Python installation:

### For Windows:
```bash
cd request
pyinstaller --onefile --windowed servicereq.py
```

The executable will be created in the `dist` folder.

### For macOS/Linux:
```bash
cd request
pyinstaller --onefile servicereq.py
```

**Note**: Make sure to include the template PDF file in the same directory as the executable.

## Browser Demo

The repository includes a separate browser-based demo for both forms in [`demo/`](demo/). It runs without a backend, generates PDFs in the visitor's browser, and does not submit or save form entries. To deploy it and add its Vercel URL to your website, see [`demo/README.md`](demo/README.md).

## Tips for Best Results

1. **Fill all required fields** before generating the PDF
2. **Use the calendar picker** for dates to ensure proper formatting
3. **Double-check totals** in the billing form before generating
4. **Specify details** when selecting "Other" or "Hand Tools" options
5. **Keep descriptions concise** to ensure they fit properly in the PDF template
6. **Save generated PDFs** with different names if you need to keep multiple versions

## File Structure

```
form2pdf/
├── billing/
│   ├── billing.py              # Billing form application
│   ├── template.pdf            # Billing form template
│   └── filled_job_order.pdf    # Generated output
├── request/
│   ├── servicereq.py           # Service request application
│   ├── request.pdf             # Service request template
│   ├── requirements.txt        # Python dependencies
│   └── filled_request_form.pdf # Generated output
└── README.md                   # This file
```

## Support

For issues or questions:
- Verify all steps in the troubleshooting section
- Check that template files are present and not corrupted
- Ensure all dependencies are properly installed
- Contact your system administrator for technical support

---

**Version**: 1.0  
**Last Updated**: January 2026
