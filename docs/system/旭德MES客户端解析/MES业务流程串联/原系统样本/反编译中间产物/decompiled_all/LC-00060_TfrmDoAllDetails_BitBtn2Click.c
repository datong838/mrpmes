
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn2Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined *puVar4;
  undefined *puStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_18;
  undefined auStack_14 [8];
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_18 = 0;
  uStack_8 = 0;
  puStack_24 = &UNK_0068b619;
  puStack_28 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_28;
  FUN_004095b4(*(undefined4 *)(param_1 + 0x410),&uStack_18);
  iVar3 = FUN_00404b4c(uStack_18);
  if (iVar3 == 0) {
    puVar4 = &UNK_0068b5ca;
    FUN_0044ab1c(&UNK_0068b634,0,CONCAT22(extraout_var,_UNK_0068b628),0);
  }
  else {
    puVar4 = auStack_14;
    cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,param_1 + 0x40c,&uStack_8,puVar4,auStack_c)
    ;
    if (cVar2 != '\0') {
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x32c),uStack_8);
    }
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = puVar4;
  puStack_28 = &UNK_0068b620;
  FUN_00404894(&uStack_18,puVar4,puVar1);
  FUN_00404894(&uStack_8);
  return;
}

