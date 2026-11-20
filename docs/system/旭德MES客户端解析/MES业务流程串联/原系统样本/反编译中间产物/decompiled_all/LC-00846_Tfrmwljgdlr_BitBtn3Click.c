
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn3Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  undefined2 extraout_var;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined *puStack_3c;
  undefined *puStack_38;
  undefined *puStack_34;
  undefined *puStack_30;
  undefined **ppuStack_2c;
  undefined **ppuStack_28;
  undefined **ppuStack_24;
  undefined *puStack_20;
  undefined *puStack_1c;
  undefined *puStack_18;
  undefined *puStack_14;
  undefined4 *puStack_c;
  undefined **ppuStack_8;
  
  puStack_14 = &stack0xfffffffc;
  iVar3 = 7;
  do {
    ppuStack_8 = (undefined **)0x0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_18 = &UNK_0085d65e;
  puStack_1c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_1c;
  puStack_20 = &UNK_0085d4c6;
  cVar2 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0xc4))();
  if (cVar2 == '\0') {
    puStack_20 = (undefined *)0x1;
    ppuStack_24 = (undefined **)&UNK_0085d55c;
    cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,&ppuStack_8,&puStack_c);
    uVar4 = cVar2 == '\0';
    if (!(bool)uVar4) {
      ppuStack_24 = (undefined **)&UNK_0085d56f;
      FUN_004095b4(ppuStack_8,&ppuStack_2c);
      ppuStack_24 = (undefined **)&UNK_0085d57c;
      FUN_00404c90(ppuStack_2c,&UNK_0085d698);
      if ((bool)uVar4) {
        ppuStack_24 = &puStack_30;
        ppuStack_28 = (undefined **)&UNK_0085d597;
        FUN_00451a88(*(undefined4 *)(*(int *)PTR_DAT_00a7dd1c + 0x30c),&puStack_34);
        ppuStack_28 = (undefined **)&UNK_0085d5a9;
        FUN_00404da4(puStack_34,0x7f,1);
        ppuStack_24 = (undefined **)&UNK_0085d5b6;
        FUN_00404c90(puStack_30,&UNK_0085d6a4);
        if ((bool)uVar4) {
          ppuStack_24 = (undefined **)0x0;
          ppuStack_28 = (undefined **)&UNK_0085d5cd;
          FUN_0044ab1c(&UNK_0085d6b4,0,CONCAT22(extraout_var,_UNK_0085d6a8));
          goto code_r0x0085d616;
        }
      }
      ppuStack_24 = (undefined **)puStack_c;
      ppuStack_28 = (undefined **)&UNK_0085d680;
      ppuStack_2c = ppuStack_8;
      puStack_30 = &UNK_0085d68c;
      puStack_34 = &UNK_0085d5ec;
      FUN_00404c0c(&puStack_38,4);
      ppuStack_24 = (undefined **)&UNK_0085d5fa;
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3a4),puStack_38);
      ppuStack_24 = (undefined **)&UNK_0085d608;
      FUN_00451a88(*(undefined4 *)(param_1 + 0x3a4),&puStack_3c);
      ppuStack_24 = (undefined **)&UNK_0085d616;
      FUN_004048e8(param_1 + 0x444,puStack_3c);
    }
  }
  else {
    puStack_20 = &UNK_0085d674;
    ppuStack_24 = &puStack_18;
    ppuStack_28 = &puStack_1c;
    ppuStack_2c = (undefined **)&UNK_0085d4e9;
    cVar2 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&stack0xfffffff0,&puStack_14);
    if (cVar2 != '\0') {
      ppuStack_2c = (undefined **)&UNK_0085d4fc;
      FUN_004095b4(unaff_EBX,&ppuStack_24);
      ppuStack_2c = ppuStack_24;
      puStack_30 = &UNK_0085d680;
      puStack_34 = puStack_14;
      puStack_38 = &UNK_0085d68c;
      puStack_3c = &UNK_0085d519;
      FUN_00404c0c(&puStack_20,4);
      ppuStack_24 = (undefined **)&UNK_0085d527;
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3a4),puStack_20);
      ppuStack_24 = (undefined **)&UNK_0085d535;
      FUN_00451a88(*(undefined4 *)(param_1 + 0x3a4),&ppuStack_28);
      ppuStack_24 = (undefined **)&UNK_0085d543;
      FUN_004048e8(param_1 + 0x448,ppuStack_28);
    }
  }
code_r0x0085d616:
  puVar1 = puStack_18;
  *in_FS_OFFSET = puStack_20;
  puStack_18 = &UNK_0085d665;
  puStack_1c = &UNK_0085d62b;
  FUN_00404894(&puStack_3c,puStack_20,puVar1);
  puStack_1c = &UNK_0085d633;
  FUN_00404894(&puStack_38);
  puStack_1c = &UNK_0085d640;
  FUN_004048b8(&puStack_34,2);
  puStack_1c = &UNK_0085d648;
  FUN_00404894(&ppuStack_2c);
  puStack_1c = &UNK_0085d650;
  FUN_00404894(&ppuStack_28);
  puStack_1c = &UNK_0085d65d;
  FUN_004048b8(&ppuStack_24,8);
  return;
}

