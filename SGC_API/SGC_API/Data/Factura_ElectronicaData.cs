using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Factura_ElectronicaData
    {
        // 1. REGISTRAR FACTURA ELECTRÓNICA
        public static bool registrarFacturaElectronica(Factura_Electronica oFactura)
        {
            ConexionBD objEst = new ConexionBD();
            string cufe = string.IsNullOrEmpty(oFactura.cufe) ? "NULL" : $"'{oFactura.cufe}'";
            string xml = string.IsNullOrEmpty(oFactura.xml_ubl) ? "NULL" : $"'{oFactura.xml_ubl}'";

            string sentencia = $"EXECUTE usp_facturas_electronicas_registrar {oFactura.id_pedido}, {oFactura.id_cliente}, {oFactura.subtotal}, {oFactura.iva}, {oFactura.total}, {cufe}, {xml}, '{oFactura.estado_dian}', {oFactura.retefuente}, {oFactura.reteiva}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR FACTURA ELECTRÓNICA
        public static bool actualizarFacturaElectronica(Factura_Electronica oFactura)
        {
            ConexionBD objEst = new ConexionBD();
            string cufe = string.IsNullOrEmpty(oFactura.cufe) ? "NULL" : $"'{oFactura.cufe}'";
            string xml = string.IsNullOrEmpty(oFactura.xml_ubl) ? "NULL" : $"'{oFactura.xml_ubl}'";

            string sentencia = $"EXECUTE usp_facturas_electronicas_actualizar {oFactura.id_factura}, {oFactura.id_pedido}, {oFactura.id_cliente}, {cufe}, {xml}, '{oFactura.estado_dian}', {oFactura.subtotal}, {oFactura.iva}, {oFactura.retefuente}, {oFactura.reteiva}, {oFactura.total}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR FACTURA ELECTRÓNICA
        public static bool eliminarFacturaElectronica(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_facturas_electronicas_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR FACTURAS ELECTRÓNICAS
        public static List<Factura_Electronica> Listar()
        {
            List<Factura_Electronica> oLista = new List<Factura_Electronica>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_facturas_electronicas_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Factura_Electronica()
                    {
                        id_factura = Convert.ToInt32(dr["id_factura"]),
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        cufe = dr["cufe"]?.ToString(),
                        estado_dian = dr["estado_dian"].ToString(),
                        subtotal = Convert.ToDecimal(dr["subtotal"]),
                        iva = Convert.ToDecimal(dr["iva"]),
                        retefuente = Convert.ToDecimal(dr["retefuente"]),
                        reteiva = Convert.ToDecimal(dr["reteiva"]),
                        total = Convert.ToDecimal(dr["total"]),
                        fecha_emision = Convert.ToDateTime(dr["fecha_emision"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER FACTURA POR ID
        public static List<Factura_Electronica> Obtener(int id)
        {
            List<Factura_Electronica> oLista = new List<Factura_Electronica>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_facturas_electronicas_consultar @id_factura = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Factura_Electronica()
                    {
                        id_factura = Convert.ToInt32(dr["id_factura"]),
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        cufe = dr["cufe"]?.ToString(),
                        xml_ubl = dr["xml_ubl"]?.ToString(),
                        estado_dian = dr["estado_dian"].ToString(),
                        subtotal = Convert.ToDecimal(dr["subtotal"]),
                        iva = Convert.ToDecimal(dr["iva"]),
                        retefuente = Convert.ToDecimal(dr["retefuente"]),
                        reteiva = Convert.ToDecimal(dr["reteiva"]),
                        total = Convert.ToDecimal(dr["total"]),
                        fecha_emision = Convert.ToDateTime(dr["fecha_emision"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}