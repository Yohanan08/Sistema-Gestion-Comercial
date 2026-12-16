using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Documento_Proveedor
    {
        public int id_documento { get; set; }
        public int id_entrada { get; set; }
        public string archivo_url { get; set; }
        public string tipo_archivo { get; set; }
        public int id_usuario { get; set; }
        public DateTime fecha { get; set; }
    }
}